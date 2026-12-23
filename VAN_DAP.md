# Vấn đáp Letters Social Mini · Buổi 5–7

> Em làm bảng tin lớp học bằng React và Vite. App giữ danh sách bài viết để phần tìm kiếm, bộ lọc và các trang đều dùng chung. Mỗi PostCard tự quản lý việc mở bình luận hay xem thêm. Khi cần sửa dữ liệu chung, component con gọi hàm mà App truyền xuống.

## Đăng nhập và đăng xuất

Đăng nhập bằng tài khoản mẫu **minhchi** và mật khẩu **demo123** trước khi chạy kịch bản. Chỉ dùng dữ liệu mẫu. Đây là bản minh họa trong trình duyệt.

**Nếu nhập sai thì sao?** [Login.jsx](src/components/Login.jsx) dùng useState quản lý tên, mật khẩu, thông báo lỗi và nút hiện mật khẩu. handleSubmit gọi preventDefault, so sánh với thông tin mẫu và chỉ gọi onLogin khi đúng.

**Vì sao F5 vẫn đăng nhập?** App đọc khóa letters.session từ sessionStorage khi khởi tạo. Khi đăng nhập thành công, handleLogin lưu tên mẫu và đổi loggedIn thành true để hiện SocialPage. Nếu trình duyệt chặn lưu trữ thì F5 sẽ mất phiên.

**Đăng xuất có xóa bài không?** Nhấn biểu tượng thoát cạnh avatar. Header gọi onLogout, App xóa khóa phiên và gỡ SocialPage. Bài đã lưu trong localStorage vẫn còn. Thử tải lại trang rồi đăng nhập lại để kiểm tra.

Trong các phần dưới, logic bảng tin trong App.jsx nằm ở component SocialPage. App chịu trách nhiệm chọn màn hình đăng nhập hoặc bảng tin.

## Trình diễn trong 2 phút

Chạy `npm run dev` trong thư mục dự án. Nếu mới tải mã nguồn, chạy `npm ci` trước. Muốn có đúng 5 bài mẫu như ảnh, mở địa chỉ Vite trong cửa sổ riêng tư mới và giữ cửa sổ đó suốt buổi trình bày.

| Thời gian | Thao tác | Điều cần chỉ ra |
|---|---|---|
| 0–25 giây | Ở bài Nguyễn Minh Anh, bấm Thích, đổi sang Haha rồi bấm lại Haha. | Số lượt lần lượt là 4 → 5 → 5 → 4. |
| 25–45 giây | Thích lại bài đó. Chọn Học tập, bật Chỉ xem bài đã thích, rồi bỏ thích ngay trên bài. | Bộ đếm chuyển từ 1/5 sang 0/5. Bấm Xóa bộ lọc để thấy lại cả 5 bài. |
| 45–80 giây | Mở Tạo bài viết. Thử nhập `abc`, bấm Đăng bài, rồi thay bằng đoạn mẫu bên dưới. Chọn ảnh nhỏ và đăng. | Lần đầu form báo lỗi. Lần sau bài mới xuất hiện, tiêu đề tab đổi thành 6 bài viết. |
| 80–105 giây | Bấm Xem thêm, gửi bình luận, lưu bài rồi mở Đã lưu. Tải lại trang. | Bài và bình luận vẫn còn nếu trình duyệt lưu thành công. Mở lại phần bình luận để xem. |
| 105–120 giây | Vào Cá nhân, mở menu ba chấm, sửa bài rồi quay về bảng tin. | Form được dùng lại. Bài có nhãn Đã chỉnh sửa và vẫn giữ bình luận. |

**Nội dung mẫu để thử Xem thêm và hashtag**

> Hôm nay mình học cách dùng #React để làm bảng tin lớp. Khi mình bấm Thích, React cập nhật số lượt ngay trên bài viết mà không cần tải lại cả trang. #HocTap

## Ảnh 04 · [Bảng tin và tương tác](../04-Focus-Bang-tin.png)

Các số dưới đây khớp với ghi chú trên ảnh. Màu đỏ đánh dấu nội dung thực hành, màu tím đánh dấu phần mở rộng. Đây là cách phân nhóm để trình bày, chưa có mức điểm cộng cụ thể.

### 1. Tạo bài viết — Vì sao một nút vừa mở vừa đóng form?

Trong [App.jsx](src/App.jsx), em dùng `showForm` để nhớ form có đang mở hay không. Khi bấm, `setShowForm(!showForm)` đảo giá trị. Toán tử `? :` chọn nhãn nút, còn `&&` quyết định có hiển thị `CreatePostForm` hay không. Đóng form sẽ gỡ component nên bản nháp chưa đăng cũng mất.

### 2. Bộ lọc kết hợp — Vì sao phải giữ trạng thái thích ở App?

App cần biết bài nào đã thích để lọc cả danh sách. Em lọc theo trang trước, rồi kiểm tra đồng thời từ khóa, chủ đề và trạng thái thích.

```js
return matchesSearch && matchesTopic && (!likedOnly || post.liked);
```

Khi bỏ chọn ô lọc, `!likedOnly` là đúng nên cả bài chưa thích cũng qua điều kiện cuối. Khi bật ô lọc, chỉ bài có `post.liked` mới qua.

### 3. Bộ đếm X/Y — Tại sao không tạo thêm state?

Em lấy X từ `filteredPosts.length` và Y từ `pagePosts.length`. Hai số đã tính được từ dữ liệu hiện tại. Ví dụ, nếu em lưu hai bài thì trang Đã lưu có mẫu số 2, dù bảng tin có 5 bài.

### 4. Đổi cảm xúc — Vì sao chuyển từ Thích sang Haha vẫn là 5?

Trong [PostCard.jsx](src/components/PostCard.jsx), `reaction` là cảm xúc đã chọn, `liked` cho biết đang có cảm xúc hay chưa và `likes` là tổng lượt. Hàm `handleLike` chỉ tăng khi chuyển từ chưa chọn sang có chọn, chỉ giảm khi bỏ cảm xúc. Đổi giữa hai cảm xúc giữ nguyên tổng.

### 5. Thích và bỏ thích — Bấm nút thì dữ liệu đi qua đâu?

1. `PostCard` gọi `handleLike` để tính giá trị mới.
2. `onUpdate` là hàm `updatePost` của App được truyền qua [NewsFeed.jsx](src/components/NewsFeed.jsx).
3. App dùng `map` tạo mảng mới. Với bài trùng `id`, em sao chép các thuộc tính cũ rồi ghi đè phần thay đổi.

```js
current.map((post) => (post.id === id ? { ...post, ...changes } : post))
```

Cách này giữ lại ảnh và bình luận của bài. Em tránh sửa trực tiếp `post.likes++` vì đối tượng đó đang thuộc state của React.

### 6. Lưu bài — Bỏ lưu có xóa bài không?

Không. Nút dấu trang chỉ đảo `saved`. Mục Đã lưu lọc các bài có `saved` là đúng. Bỏ lưu làm bài biến mất khỏi mục này nhưng vẫn còn trong bảng tin.

### 7. Bình luận — Vì sao gõ chữ và gửi bình luận dùng hai nơi lưu khác nhau?

[Comments.jsx](src/components/Comments.jsx) giữ bản nháp trong `text`. Khi gửi, em dùng `trim()` để chặn nội dung toàn khoảng trắng, tạo mảng `[...comments, comment]` rồi gọi `onChange`. PostCard chuyển mảng đó lên App qua `onUpdate`. Khi xóa, `filter` giữ lại các bình luận có mã khác mã cần xóa.

### 8. Góp ý — useRef khác useState ở điểm nào?

[Footer.jsx](src/components/Footer.jsx) chỉ cần đọc `feedbackRef.current.value` khi gửi. Trình duyệt giữ giá trị ô nhập nên mỗi lần gõ không cần cập nhật state. Form đăng bài cần đếm ký tự ngay khi gõ nên dùng `value` và `onChange`. Góp ý được lưu ở `letters.feedback` trên trình duyệt, chưa gửi đến giảng viên.

## Ảnh 05 · [Form đăng bài và bộ lọc](../05-Focus-Form.png)

Bốn mục đầu nằm trong [CreatePostForm.jsx](src/components/CreatePostForm.jsx). Hai mục cuối nằm trong [App.jsx](src/App.jsx).

### 1. Tên tác giả — Tại sao làm sạch trước khi kiểm tra?

`sanitizeText` bỏ thẻ HTML đơn giản, gộp dấu cách và tab liên tiếp rồi cắt khoảng trắng hai đầu. Ví dụ `  A  ` chỉ còn một ký tự nên không đạt yêu cầu tối thiểu hai ký tự. Tên hiển thị có thể sửa, quyền sở hữu trong bản minh họa dựa vào `mine`.

### 2. Độ dài — Vì sao nhập abc vẫn bấm được Đăng bài?

Nút bị khóa khi tên hoặc nội dung sau làm sạch bị trống, nội dung vượt 250 ký tự hoặc ảnh đang được đọc. Với `abc`, nút vẫn bấm được nhưng `validateForm` sẽ báo thiếu vì nội dung cần từ 5 đến 250 ký tự. Bộ đếm hiển thị độ dài văn bản đang gõ, còn kiểm tra dùng văn bản đã làm sạch.

### 3. Ảnh đính kèm — Ảnh được lưu ở đâu?

`fileRef` trỏ đến ô chọn tệp. `chooseImage` nhận JPG, PNG hoặc WebP tối đa 1 MB. `FileReader.readAsDataURL` đọc ảnh thành chuỗi để xem trước rồi lưu cùng bài. Nhiều ảnh có thể làm đầy bộ nhớ trình duyệt. Nếu thấy cảnh báo lưu thất bại, em đổi sang ảnh nhỏ hơn trước khi tải lại.

### 4. Đăng bài — Vì sao trang không tải lại và bài mới xuất hiện ở đầu?

`e.preventDefault()` ngăn trình duyệt gửi form theo cách mặc định. Nếu hợp lệ, form gọi `onAddPost`. Trong App, `handleAddPost` tạo bài có mã riêng, 0 lượt thích và mảng bình luận rỗng, sau đó gọi `setPosts(current => [newPost, ...current])`. App mở lại bảng tin và xóa bộ lọc. Bài đã ghim vẫn được ưu tiên hiển thị trước.

### 5. Xóa bộ lọc — Khi nào nút này xuất hiện?

`hasFilters` đúng khi có từ khóa, chọn chủ đề khác Tất cả hoặc bật lọc bài đã thích. `clearFilters()` đưa cả ba điều kiện về mặc định. Hàm không sửa mảng `posts`.

### 6. Kết quả lọc — Vì sao ảnh hiển thị 1/5 dù đang nhập bài mới?

Bài đang nhập mới là bản nháp. Trong năm bài mẫu, em chỉ thích bài thuộc chủ đề Học tập của Nguyễn Minh Anh. Khi bật cả hai điều kiện thì đúng một bài thỏa mãn. Bỏ thích bài đó sẽ khiến NewsFeed trả về thông báo không tìm thấy kết quả.

## Các chức năng ngoài hai ảnh Focus

Dùng bài vừa đăng trong phần trình diễn để thử các mục dưới đây. Thử xóa bài sau cùng để còn dữ liệu cho các thao tác khác.

### 1. Tìm kiếm — Gõ tên tác giả có tìm được bài không?

Có. Em thử gõ `minh anh` ở [Header.jsx](src/components/Header.jsx). Ô tìm kiếm gọi `onSearch` để cập nhật `query` trong App. Em ghép tên tác giả và nội dung, chuyển về chữ thường rồi dùng `includes`. Tìm kiếm bỏ qua hoa thường nhưng vẫn phân biệt dấu tiếng Việt.

### 2. Hashtag — Bấm #React có giống chọn chủ đề React không?

Em bấm `#React` trong nội dung bài. [PostCard.jsx](src/components/PostCard.jsx) tách hashtag thành nút và gọi `onTag`. App dùng `filterHome` đưa từ khóa vào ô tìm kiếm. Một bài thuộc chủ đề Học tập vẫn có thể chứa `#React`. Nếu chọn chủ đề React, App chỉ lấy bài có `post.topic` đúng bằng React.

### 3. Chủ đề lớp học — Vì sao bấm một chủ đề bên phải lại mất từ khóa cũ?

Em thử tìm một tác giả rồi bấm Học tập ở cột phải. `filterHome("", t)` đưa em về bảng tin, xóa điều kiện cũ rồi chọn chủ đề mới. Nếu muốn giữ từ khóa để lọc kết hợp, em dùng danh sách chọn ngay trên bảng tin.

### 4. Nổi bật và Khám phá — Hai nơi này xếp bài thế nào?

Em mở [App.jsx](src/App.jsx) và chỉ đoạn `[...posts].sort((a, b) => b.likes - a.likes).slice(0, 3)`. Cột Nổi bật lấy tối đa ba bài nhiều lượt thích nhất từ toàn bộ danh sách. Khám phá xếp tất cả bài thỏa bộ lọc theo lượt thích giảm dần. Vì vậy hai nơi có thể hiện kết quả khác nhau.

### 5. Chi tiết và chia sẻ — Làm sao mở riêng một bài?

Em bấm một bài trong Nổi bật hoặc mở liên kết do nút Chia sẻ sao chép. Với `#post-1`, App so mã trên URL với `post.id`, chỉ hiện bài tương ứng và ẩn bộ lọc. Nút Về bảng tin đưa em về `#home`. Nếu trình duyệt chặn sao chép, hàm `share` mở hộp thoại để em sao chép thủ công.

### 6. Bảng tin trống — Làm sao phân biệt chưa có bài với lọc không ra bài?

Em thử tìm một chuỗi không có trong dữ liệu. [NewsFeed.jsx](src/components/NewsFeed.jsx) kiểm tra `posts.length === 0` trước khi gọi `map`. Khi có bộ lọc, em báo không tìm thấy kết quả. Khi mục Đã lưu trống, em hướng dẫn bấm dấu trang. Nếu mở mã bài không tồn tại, em báo không tìm thấy bài trên trình duyệt này.

### 7. Cá nhân — Vì sao đổi tên tác giả mà bài vẫn thuộc trang của em?

Khi em đăng bài, `handleAddPost` gắn `mine: true`. Trang Cá nhân lọc theo cờ này và đếm bằng `pagePosts.length`. Tên trong form chỉ là chữ hiển thị. Ảnh bìa và avatar là tài nguyên có sẵn, chưa có chức năng thay ảnh hồ sơ.

### 8. Chỉnh sửa — Vì sao sửa nội dung vẫn giữ lượt thích và bình luận?

Em mở **••• → Chỉnh sửa**. PostCard truyền bài cũ vào [CreatePostForm.jsx](src/components/CreatePostForm.jsx) để điền sẵn dữ liệu. Khi lưu, `saveEdit` gọi `onUpdate` với mã bài cũ, dữ liệu vừa sửa và `edited: true`. App chỉ thay các trường được gửi lên. Nếu bấm Hủy, form đóng và bài cũ giữ nguyên.

### 9. Ghim và bỏ ghim — Có thể ghim nhiều bài không?

Có. Mỗi bài có cờ `pinned` riêng. Em mở menu ba chấm rồi bấm Ghim bài viết để đảo cờ. App đưa nhóm bài đã ghim lên đầu danh sách sau khi lọc. Bỏ ghim chỉ thay thứ tự hiển thị. Riêng Khám phá luôn ưu tiên số lượt thích.

### 10. Thời gian đăng — Vì sao chữ Vừa xong tự đổi sau một phút?

Bài mới dùng `Date.now()` làm mã và mốc thời gian. App dùng `setInterval` cập nhật `now` mỗi 60 giây. Hàm `timeAgo` tính số phút đã qua để hiện Vừa xong, số phút, số giờ hoặc ngày đăng. Bài mẫu dùng giờ cố định trong [posts.js](src/data/posts.js). Khi App bị gỡ, `clearInterval` dừng bộ đếm.

### 11. Thông báo — Số trên biểu tượng chuông được tính thế nào?

Em lưu một bài rồi mở Thông báo. `notify` thêm hoạt động mới lên đầu và giữ tối đa 30 mục. `alerts.filter(item => !item.read).length` đếm mục chưa đọc. Khi em bấm một mục, App đánh dấu riêng mục đó và mở bài liên quan. Đánh dấu tất cả đã đọc dùng `map` để đặt `read: true` cho mọi mục. Đây là lịch sử thao tác trên máy.

**Xem thêm có làm mất thông báo cũ không?** Em dùng showAllAlerts để chuyển giữa 5 thông báo mới nhất và toàn bộ danh sách. slice(0, 5) tạo mảng mới, giữ nguyên alerts. Khi có hơn 5 mục, nút Xem thêm hiện số mục còn ẩn. Thu gọn chỉ đổi cách hiển thị. Đánh dấu tất cả đã đọc vẫn áp dụng cho cả các mục đang ẩn.

### 12. Giao diện tối — Tại sao đổi ở Cài đặt thì nút trên đầu trang cũng đổi?

Hai nút dùng chung state `dark` trong App. Header nhận `dark` và callback `onTheme` qua props. App đổi `data-bs-theme`, còn [index.css](src/index.css) đổi các biến màu nền, màu chữ và viền. Em tải lại trang để kiểm tra lựa chọn đã lưu trong `letters.theme`.

### 13. Điều hướng — Vì sao chuyển trang mà không tải lại toàn bộ website?

[Sidebar.jsx](src/components/Sidebar.jsx) dùng liên kết như `#saved` và `#profile`. Khi phần sau dấu `#` thay đổi, App nhận sự kiện `hashchange`, đọc trang mới và gọi `resetView` để đóng form, hiện bảng tin, xóa bộ lọc và cuộn lên đầu. Hàm cleanup gỡ bộ lắng nghe khi App bị gỡ.

### 14. Màn hình điện thoại — Tại sao thanh bên chuyển xuống dưới?

Em thu nhỏ cửa sổ để minh họa. CSS dùng `@media` để ẩn cột bên phải từ 1.120 px trở xuống. Từ 850 px trở xuống, thanh điều hướng nằm cố định dưới màn hình. Các nút vẫn dùng chung dữ liệu và hàm xử lý với giao diện máy tính.

### 15. Xóa bài — Sau khi xác nhận, những dữ liệu nào thay đổi?

Em thử **••• → Xóa bài viết → Hủy** trước, sau đó làm lại và xác nhận. `handleDelete` dùng `filter` để loại bài trùng mã có `mine: true` và xóa các thông báo liên quan. Bình luận và trạng thái lưu nằm trong bài nên cũng mất theo. Nếu đang xem chi tiết, App đưa em về bảng tin. Tiêu đề tab giảm một bài.


## Câu hỏi giảng viên có thể hỏi thêm

**Render khác commit thế nào?** Render là lúc React gọi component để tính giao diện. Commit là lúc React áp dụng thay đổi cần thiết vào DOM. Khi bấm Thích, nhiều component có thể được gọi lại dù chỉ một số chi tiết trên màn hình thay đổi.

**Vì sao tiêu đề tab thay đổi khi đăng bài nhưng không đổi khi thích?** Effect cập nhật `document.title` phụ thuộc vào `[posts.length]`. Thích chỉ đổi thuộc tính của bài nên số lượng bài giữ nguyên.

**Ẩn bảng tin rồi hiện lại thì còn gì?** NewsFeed bị gỡ nên hàm cleanup chạy. App vẫn giữ danh sách bài, còn trạng thái riêng như `expanded` trong PostCard được khởi tạo lại. Trong môi trường phát triển, `StrictMode` ở [main.jsx](src/main.jsx) có thể chạy thêm chu kỳ thiết lập và dọn dẹp để phát hiện lỗi.

**Vì sao chỉ bài dài mới có Xem thêm?** PostCard kiểm tra `post.content.length > 120`. Mỗi thẻ có `expanded` riêng. `key={post.id}` giúp React nhận diện đúng thẻ khi chèn hoặc sắp xếp lại bài.

**Khác nhau giữa map, filter và sort?** Em dùng `map` để tạo danh sách hoặc cập nhật bài, `filter` để chọn bài, `sort` để sắp xếp. Vì `sort` sửa mảng tại chỗ, em gọi nó trên mảng mới sau khi lọc. Khám phá ưu tiên lượt thích, bảng tin ưu tiên bài ghim.

**Khi F5, dữ liệu đến từ đâu?** `readList` đọc `letters.posts` bằng `JSON.parse`. Nếu chưa có danh sách hợp lệ, App dùng [dữ liệu mẫu](src/data/posts.js). Effect lưu bài và thông báo bằng `JSON.stringify`. Trình duyệt khác hoặc địa chỉ khác, kể cả khác cổng localhost, có vùng lưu riêng.

**Đăng nhập có xác thực trên máy chủ chưa?** Hiện ứng dụng so sánh thông tin mẫu tại trình duyệt. Chưa có máy chủ xác thực. `mine` chỉ đánh dấu bài tạo tại chỗ. Nút chia sẻ sao chép liên kết dạng `#post-123`. Người mở cần có bài tương ứng trong dữ liệu của họ. Liên kết không mang theo nội dung hoặc ảnh.
