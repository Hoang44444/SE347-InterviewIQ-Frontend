# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Sinh viên CNTT chuẩn bị cho buổi phỏng vấn đầu tiên, tập một mình ở nhà trước camera, thường hồi hộp. Người chấm đồ án SE347 là khán giả thứ hai khi demo. (Suy ra từ surface brief của trang chủ; chưa có người dùng thật nào xác nhận.)

## Product Purpose

InterviewIQ giúp luyện phỏng vấn: người dùng tải CV (PDF), nhận 3 đến 10 câu hỏi sinh từ CV và từ mô tả công việc nếu có, trả lời trước camera (có ghi hình và giám sát), rồi nhận điểm theo tiêu chí và nhận xét để sửa câu trả lời. Thành công là người dùng quay lại luyện thêm buổi và điểm đi lên qua các buổi.

## Positioning

Câu hỏi bám theo chính CV của người dùng, không phải ngân hàng câu hỏi chung chung.

## Operating Context

Vùng làm việc sau đăng nhập gồm: Tổng quan, Phòng phỏng vấn (danh sách buổi, phòng chờ kiểm tra camera/micro, phòng ghi hình, chấm điểm), Ngân hàng câu hỏi, Lịch sử, CV của tôi, Hồ sơ. Buổi tập có đồng hồ đếm ngược, ghi video từng câu, phản hồi giọng nói và giám sát tính toàn vẹn.

## Capabilities and Constraints

- Tiếng Việt toàn bộ giao diện. Điểm thang 0 đến 10; tổng quan có điểm trung bình, điểm cao nhất, số buổi hoàn thành, số câu đã trả lời, xu hướng điểm, so sánh theo tiêu chí và nhận xét AI.
- Giữ tên InterviewIQ, font Be Vietnam Pro, thang xanh `brand`; màu mới chỉ thêm qua `src/styles/tokens.css`; dùng `@/components/ui`; đường dẫn ở `src/routes/paths.ts`.
- Phòng phỏng vấn phải vừa một màn hình khi đang ghi hình.
- Không bịa số liệu, lời chứng thực hay lời hứa sản phẩm chưa có.

## Brand Commitments

Logo là kính lúp trên ô bo tròn xanh đêm. Robot mascot thuộc về phòng phỏng vấn, không đặt lên trang chủ.

## Evidence on Hand

Dữ liệu thật đến từ API backend (thống kê, buổi phỏng vấn, chấm điểm). Phòng demo `/dev/interview-room` dùng câu hỏi mẫu. Không có lời chứng thực hay số người dùng; không được bịa.

## Product Principles

- Câu hỏi đến từ CV của bạn: mọi màn nhắc người dùng rằng nội dung là của họ.
- Nói thẳng, không thổi phồng: điểm và nhận xét chỉ hiển thị khi có thật.
- Người đang hồi hộp cần màn yên tĩnh: ít thứ tranh sự chú ý, hành động tiếp theo luôn rõ.
- Mọi ví dụ phải gắn nhãn là ví dụ.
