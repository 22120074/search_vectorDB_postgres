# Search VectorDB with PostgreSQL

## Overview

Dự án xây dựng hệ thống tìm kiếm ngữ nghĩa (Semantic Search) / tìm kiếm vector (Vector Search) cho dữ liệu sản phẩm thương mại điện tử Tiki tiếng Việt bằng **PostgreSQL** (mở rộng `pgvector`).

> **Trạng thái hiện tại:** Repository hiện mới chứa thư mục dữ liệu `dataset/`. Mã nguồn xử lý dữ liệu, tạo embedding và truy vấn PostgreSQL sẽ được bổ sung trong các bước tiếp theo.

## Dataset

Dữ liệu sử dụng là bộ **Vietnamese Tiki E-Commerce Dataset** trên Kaggle:

- **URL:** https://www.kaggle.com/datasets/michaelminhpham/vietnamese-tiki-e-commerce-dataset?resource=download
- **Thư mục lưu trữ:** `dataset/`
- **Các tệp CSV hiện có:**
  - `dataset/vietnamese_tiki_products_backpacks_suitcases.csv` (Balo & Vali)
  - `dataset/vietnamese_tiki_products_fashion_accessories.csv` (Phụ kiện thời trang)
  - `dataset/vietnamese_tiki_products_men_bags.csv` (Túi nam)
  - `dataset/vietnamese_tiki_products_men_shoes.csv` (Giày nam)
  - `dataset/vietnamese_tiki_products_women_bags.csv` (Túi nữ)
  - `dataset/vietnamese_tiki_products_women_shoes.csv` (Giày nữ)

Một số trường dữ liệu chính trong các tệp CSV gồm: `id`, `name`, `description`, `original_price`, `price`, `fulfillment_type`, `brand`, `review_count`, `rating_average`, `favourite_count`, `pay_later`, `current_seller`, `date_created`, `number_of_images`, `vnd_cashback`, `has_video`, `category`, `quantity_sold`.

## Project Structure

```text
search_vectorDB_postgres/
├── dataset/
│   ├── vietnamese_tiki_products_backpacks_suitcases.csv
│   ├── vietnamese_tiki_products_fashion_accessories.csv
│   ├── vietnamese_tiki_products_men_bags.csv
│   ├── vietnamese_tiki_products_men_shoes.csv
│   ├── vietnamese_tiki_products_women_bags.csv
│   └── vietnamese_tiki_products_women_shoes.csv
└── README.md
```

## Planned Workflow

1. **Chuẩn bị dữ liệu:** Đọc và làm sạch dữ liệu từ các tệp CSV trong `dataset/` (tập trung vào `name`, `description`, `category`, `brand`, `price`,...).
2. **Tạo Vector Embedding:** Sinh vector nhúng cho văn bản tiếng Việt của từng sản phẩm.
3. **Lưu trữ & Đánh chỉ mục:** Nạp dữ liệu cùng vector vào PostgreSQL sử dụng extension `pgvector`.
4. **Truy vấn tìm kiếm:** Thực hiện tìm kiếm tương đồng (similarity search) kết hợp lọc theo thuộc tính sản phẩm (giá, danh mục, thương hiệu, đánh giá).
