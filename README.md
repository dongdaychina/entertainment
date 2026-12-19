# DongDayChina EPUB Library

Thư viện EPUB tĩnh chạy trên GitHub Pages. Giao diện đọc tối giản kiểu Kindle, dùng epub.js từ jsDelivr.

## Cấu trúc triển khai đề xuất

- Repository website: `dongdaychina.github.io` (hoặc repo riêng nếu muốn).
- Repository lưu sách công khai: tạo repo `epub-library` trên tài khoản `dongdaychina`.
- Upload các file `.epub` vào thư mục `books/` của repo `epub-library`.
- Trong file `books.json` của website, thêm metadata truyện và URL raw GitHub.

Ví dụ một mục trong mảng `books`:

```json
{
  "id": "truyen-mau-01",
  "title": "Tên truyện",
  "author": "Tên tác giả",
  "category": "Tiên hiệp",
  "description": "Giới thiệu ngắn về truyện.",
  "file": "https://raw.githubusercontent.com/dongdaychina/epub-library/main/books/ten-truyen.epub",
  "cover": "",
  "language": "Tiếng Việt",
  "updated": "2026-12-19",
  "color": "#8d5146"
}
```

Có thể thêm `cover` bằng URL ảnh bìa công khai. `file` phải là URL tải trực tiếp đến file EPUB; repo chứa sách cần để Public để độc giả đọc và tải được.

## Nhạc nền

Website có trình phát nhạc nổi ở góc dưới màn hình. Bạn có thể thêm các bản nhạc nền do bạn sở hữu hoặc được phép sử dụng:

1. Tạo thư mục `assets/music/` trong repo website và upload các file MP3/OGG.
2. Mở `music.json`, thêm từng bài vào mảng `tracks`, ví dụ:

```json
{
  "tracks": [
    {
      "title": "Piano thư giãn",
      "artist": "DongDayChina",
      "file": "assets/music/piano-thu-gian.mp3"
    },
    {
      "title": "Đêm yên tĩnh",
      "artist": "DongDayChina",
      "file": "assets/music/dem-yen-tinh.mp3"
    }
  ]
}
```

3. Commit `music.json` và các file nhạc. Người đọc sẽ thấy danh sách bài hát để chọn, phát/tạm dừng và chỉnh âm lượng. Trình duyệt thường yêu cầu người dùng bấm Phát; website không tự bật âm thanh khi vừa mở.
4. Người đọc cũng có thể chọn file nhạc từ máy của họ; file này chỉ phát trên thiết bị đó, không được tải lên website.

## Đưa website lên GitHub Pages

1. Tạo repository `epub-library` (Public), thêm thư mục `books/` và upload EPUB.
2. Upload toàn bộ file trong gói website này vào thư mục gốc của repository GitHub Pages mà bạn muốn dùng cho trang Giải trí.
3. Sửa `books.json` theo ví dụ ở trên.
4. Commit. Website tự tải danh mục từ `books.json`.

Nếu dùng repository `dongdaychina.github.io` làm trang chủ, có thể đặt website này trong thư mục `entertainment/` để URL là `https://dongdaychina.github.io/entertainment/`. Nếu muốn thay trang `/iptv/` hiện tại, upload vào repository đang phục vụ đường dẫn đó thay vì thư mục mới.

## Lưu ý

- GitHub Pages không có chức năng upload file trực tiếp từ khách truy cập. Quản trị viên đăng EPUB qua GitHub.
- Không đặt GitHub Personal Access Token trong JavaScript hoặc website công khai.
- Chỉ đăng tải sách bạn sở hữu hoặc có quyền phân phối. Repo Public đồng nghĩa file EPUB có thể được tải trực tiếp bởi bất kỳ ai.
- Dùng file EPUB không DRM; một số sách có DRM không thể đọc bằng trình đọc trên web.
- epub.js được tải từ jsDelivr nên trình đọc cần kết nối Internet. Trình đọc có nền sáng/tối, chỉnh cỡ chữ, thanh tiến độ và lưu vị trí đọc trên thiết bị.
- Chỉ thêm nhạc bạn có quyền sử dụng; file nhạc đặt trong repo Public có thể được mọi người tải trực tiếp.
