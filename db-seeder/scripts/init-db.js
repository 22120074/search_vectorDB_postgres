"use strict";

/**
 * ============================================================================
 * SCRIPT KHỞI TẠO CƠ SỞ DỮ LIỆU POSTGRESQL (IDEMPOTENT)
 * - Chạy lần đầu để tạo extensions, hàm hỗ trợ, bảng, trigger và indexes.
 * - Các lần chạy sau sẽ giữ nguyên dữ liệu cũ (nhờ IF NOT EXISTS).
 * ============================================================================
 */

const path = require("node:path");
const { Pool } = require("pg");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

// Số chiều của vector embedding (voyage-4 hỗ trợ 256, 512, 1024, 2048)
const EMBEDDING_DIM = Number.parseInt(process.env.EMBEDDING_DIM || "2048", 10);

if (
  !Number.isInteger(EMBEDDING_DIM) ||
  EMBEDDING_DIM <= 0 ||
  EMBEDDING_DIM > 16000
) {
  console.error(
    `Giá trị EMBEDDING_DIM không hợp lệ: "${process.env.EMBEDDING_DIM}". Phải là số nguyên từ 1 đến 16000.`,
  );
  process.exit(1);
}

/**
 * Tạo PostgreSQL Connection Pool từ biến môi trường (.env).
 * Ưu tiên DATABASE_URL nếu có, ngược lại dùng từng thông số PGHOST, PGPORT...
 */
function createPool() {
  if (process.env.DATABASE_URL) {
    return new Pool({ connectionString: process.env.DATABASE_URL });
  }

  return new Pool({
    host: process.env.PGHOST || "localhost",
    port: Number.parseInt(process.env.PGPORT || "1234", 10),
    database: process.env.PGDATABASE || "tiki_hybrid_search",
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "postgres",
  });
}

async function initDb() {
  const pool = createPool();
  const client = await pool.connect();

  try {
    console.log(
      "[1/5] Đang kích hoạt các PostgreSQL extensions (vector, unaccent, pg_trgm)...",
    );
    await client.query(`
      CREATE EXTENSION IF NOT EXISTS vector;   -- pgvector: lưu trữ và tìm kiếm tương đồng vector
      CREATE EXTENSION IF NOT EXISTS unaccent; -- loại bỏ dấu tiếng Việt
      CREATE EXTENSION IF NOT EXISTS pg_trgm;  -- tìm kiếm gần đúng / sai chính tả theo trigram
    `);

    console.log(
      "[2/5] Đang tạo các hàm hỗ trợ (immutable_unaccent, normalize_product_category)...",
    );
    // [SQL Function - LANGUAGE sql]
    // Hàm unaccent() mặc định của PostgreSQL có tính chất STABLE nên không dùng trực tiếp được
    // trong cột GENERATED ALWAYS AS (...) STORED. Cần bọc lại thành hàm IMMUTABLE.
    await client.query(`
      CREATE OR REPLACE FUNCTION public.immutable_unaccent(text)
      RETURNS text
      LANGUAGE sql
      IMMUTABLE
      PARALLEL SAFE
      STRICT
      AS $$
        SELECT public.unaccent('public.unaccent', $1);
      $$;
    `);

    // [SQL Function - Trigger Function (LANGUAGE plpgsql)]
    // Chuẩn hóa cột category: nếu là 'Root' (không phân biệt hoa/thường) hoặc chuỗi rỗng thì chuyển thành NULL.
    // Chạy ở BEFORE INSERT OR UPDATE để các cột sinh tự động (fts_vector, search_text_unaccent) không đánh index chữ 'Root'.
    await client.query(`
      CREATE OR REPLACE FUNCTION public.normalize_product_category()
      RETURNS trigger
      LANGUAGE plpgsql
      AS $$
      BEGIN
        IF NEW.category IS NOT NULL THEN
          NEW.category := NULLIF(BTRIM(NEW.category), '');
          IF NEW.category IS NOT NULL AND LOWER(NEW.category) = 'root' THEN
            NEW.category := NULL;
          END IF;
        END IF;

        NEW.updated_at := NOW();
        RETURN NEW;
      END;
      $$;
    `);

    console.log(
      `[3/5] Đang tạo bảng dữ liệu (products với vector(${EMBEDDING_DIM}), synonyms)...`,
    );
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        -- Các trường dữ liệu ánh xạ trực tiếp từ các tệp CSV Tiki
        id                   BIGINT PRIMARY KEY,
        name                 TEXT NOT NULL,
        description          TEXT,
        original_price       BIGINT,
        price                BIGINT,
        fulfillment_type     TEXT,
        brand                TEXT,
        review_count         INTEGER NOT NULL DEFAULT 0,
        rating_average       NUMERIC(3, 2) NOT NULL DEFAULT 0.00,
        favourite_count      INTEGER NOT NULL DEFAULT 0,
        pay_later            BOOLEAN NOT NULL DEFAULT FALSE,
        current_seller       TEXT,
        date_created         INTEGER,
        number_of_images     INTEGER NOT NULL DEFAULT 0,
        vnd_cashback         BIGINT NOT NULL DEFAULT 0,
        has_video            BOOLEAN NOT NULL DEFAULT FALSE,
        category             TEXT CHECK (category IS NULL OR LOWER(BTRIM(category)) <> 'root'),
        quantity_sold        INTEGER NOT NULL DEFAULT 0,
        source_file          TEXT, -- Tên file CSV nguồn (hữu ích khi category bị NULL)

        -- Chuỗi không dấu viết thường dùng cho tìm kiếm mờ (pg_trgm)
        search_text_unaccent TEXT GENERATED ALWAYS AS (
          LOWER(
            public.immutable_unaccent(
              COALESCE(name, '') || ' ' ||
              COALESCE(brand, '') || ' ' ||
              COALESCE(category, '')
            )
          )
        ) STORED,

        -- Vector Full-Text Search có đánh trọng số:
        -- A: tên sản phẩm | B: thương hiệu + danh mục | C: mô tả chi tiết
        fts_vector           TSVECTOR GENERATED ALWAYS AS (
          setweight(to_tsvector('simple', public.immutable_unaccent(COALESCE(name, ''))), 'A') ||
          setweight(to_tsvector('simple', public.immutable_unaccent(COALESCE(brand, '') || ' ' || COALESCE(category, ''))), 'B') ||
          setweight(to_tsvector('simple', public.immutable_unaccent(COALESCE(description, ''))), 'C')
        ) STORED,

        -- Vector ngữ nghĩa (pgvector)
        embedding            VECTOR(${EMBEDDING_DIM}),

        created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Bảng lưu từ điển viết tắt / đồng nghĩa tiếng Việt (ví dụ: đt -> điện thoại, ip -> iphone)
    await client.query(`
      CREATE TABLE IF NOT EXISTS synonyms (
        id         SERIAL PRIMARY KEY,
        term       TEXT NOT NULL UNIQUE,
        synonyms   TEXT[] NOT NULL DEFAULT '{}',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    console.log(
      '[4/5] Đang gắn trigger chuẩn hóa category ("Root" -> NULL)...',
    );
    await client.query(`
      DROP TRIGGER IF EXISTS trg_products_normalize_category ON products;
      CREATE TRIGGER trg_products_normalize_category
      BEFORE INSERT OR UPDATE ON products
      FOR EACH ROW
      EXECUTE FUNCTION public.normalize_product_category();
    `);

    // pgvector giới hạn index HNSW trên kiểu vector (float32) tối đa 2000 chiều.
    // Khi EMBEDDING_DIM > 2000 (như 2048), cần ép kiểu sang halfvec (float16, hỗ trợ tới 4000 chiều).
    const hnswIndexExpr =
      EMBEDDING_DIM > 2000
        ? `(embedding::halfvec(${EMBEDDING_DIM})) halfvec_cosine_ops`
        : `embedding vector_cosine_ops`;

    console.log(
      "[5/5] Đang tạo các chỉ mục (GIN FTS, GIN pg_trgm, HNSW vector, B-Tree)...",
    );
    await client.query(`
      -- Chỉ mục GIN cho Full-Text Search
      CREATE INDEX IF NOT EXISTS idx_products_fts_vector
        ON products USING GIN (fts_vector);

      -- Chỉ mục GIN cho tìm kiếm gần đúng / sai chính tả (pg_trgm)
      CREATE INDEX IF NOT EXISTS idx_products_search_text_trgm
        ON products USING GIN (search_text_unaccent gin_trgm_ops);

      -- Chỉ mục HNSW cho tìm kiếm ngữ nghĩa (khoảng cách Cosine)
      CREATE INDEX IF NOT EXISTS idx_products_embedding_hnsw
        ON products USING hnsw (${hnswIndexExpr})
        WITH (m = 16, ef_construction = 64);

      -- Các chỉ mục B-Tree phục vụ lọc và sắp xếp phổ biến
      CREATE INDEX IF NOT EXISTS idx_products_category
        ON products (category);

      CREATE INDEX IF NOT EXISTS idx_products_brand
        ON products (brand);

      CREATE INDEX IF NOT EXISTS idx_products_price
        ON products (price);

      CREATE INDEX IF NOT EXISTS idx_products_rating_average
        ON products (rating_average DESC);

      CREATE INDEX IF NOT EXISTS idx_products_quantity_sold
        ON products (quantity_sold DESC);
    `);

    console.log("Khởi tạo cơ sở dữ liệu thành công.");
  } finally {
    client.release();
    await pool.end();
  }
}

if (require.main === module) {
  initDb().catch((err) => {
    console.error("Khởi tạo cơ sở dữ liệu thất bại:", err);
    process.exit(1);
  });
}

module.exports = { initDb };
