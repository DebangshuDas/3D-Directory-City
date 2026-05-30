## Table `admin_requests`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `requester_user_id` | `text` |  |
| `type` | `text` |  |
| `building_id` | `uuid` |  Nullable |
| `floor_id` | `uuid` |  Nullable |
| `details` | `jsonb` |  Nullable |
| `status` | `text` |  |
| `handled_by_user_id` | `text` |  Nullable |
| `response_message` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `buildings`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `name` | `text` |  |
| `admin_user_id` | `text` |  Nullable Unique |
| `root_path` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `city_config`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `root_type` | `text` |  |
| `root_value` | `text` |  |
| `updated_by_user_id` | `text` |  Nullable |
| `updated_at` | `timestamptz` |  |

## Table `floors`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `building_id` | `uuid` |  |
| `name` | `text` |  |
| `sort_order` | `int4` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `rooms`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `floor_id` | `uuid` |  |
| `name` | `text` |  |
| `file_key` | `text` |  Nullable |
| `size` | `int8` |  Nullable |
| `mime_type` | `text` |  Nullable |
| `uploaded_by` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

## Table `users`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `text` | Primary |
| `username` | `text` | Unique |
| `full_name` | `text` |  |
| `password_hash` | `text` |  |
| `token` | `text` |  Unique |
| `role` | `text` |  |
| `car_color` | `text` |  |
| `assigned_building_id` | `uuid` |  Nullable |
| `status` | `text` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

