# PawPal: kế hoạch thú cưng ảo AI

Dec 16, 2026 · @phamjhanhj

## 1. Tổng quan và mục tiêu

PawPal là dự án xây một thú cưng ảo sống trong trình duyệt Chrome: nó nhắc bạn uống nước, nghỉ mắt, ngủ gật khi bạn im lặng lâu, mừng khi bạn xong việc, và trò chuyện bằng AI với tính cách riêng mà nó nhớ qua thời gian. Bản MVP làm trong 6 tuần, một mình, khoảng 10-12 giờ mỗi tuần (giả định, chỉnh lại nếu khác). Tên tạm của thú cưng là **Bông**.

| Mục tiêu | Cách đo |
| --- | --- |
| Sản phẩm chạy thật | Extension cài được, có link tải |
| Có người dùng thật | 30 người dùng thử, 10 người còn dùng sau 7 ngày |
| Chiều sâu kỹ thuật | Bộ nhớ AI dài hạn, kiểm soát chi phí API, đồng bộ nhiều thiết bị |
| Đẹp cho CV | README, GIF demo, sơ đồ kiến trúc, số liệu sử dụng |

Ngoài phạm vi MVP: app điện thoại, thanh toán, mạng xã hội giữa các thú cưng. Những thứ này chỉ làm sau khi có người dùng giữ lại.

## 2. Trải nghiệm người dùng và tính năng MVP

MVP gồm 7 tính năng, đủ để người dùng thấy Bông "sống" mà chưa cần làm quá rộng.

| # | Tính năng | Mô tả | Ưu tiên |
| --- | --- | --- | --- |
| 1 | Hiện diện trên trang | Bông nằm ở góc dưới trang web, kéo thả được, có thể thu nhỏ hoặc ẩn | Bắt buộc |
| 2 | Hoạt ảnh trạng thái | Đứng yên, đi lại, ngủ gật, vui mừng, buồn, ăn uống | Bắt buộc |
| 3 | Nhắc nhở | Uống nước, nghỉ mắt 20-20-20, đứng dậy vận động; tần suất tự chỉnh | Bắt buộc |
| 4 | Nhận biết nhàn rỗi | Không gõ hay di chuột 5 phút thì Bông ngủ; quay lại thì Bông thức dậy | Bắt buộc |
| 5 | Trò chuyện với AI | Khung chat nhỏ, Bông trả lời đúng tính cách | Bắt buộc |
| 6 | Mừng việc xong | Nút "Xong rồi!" hoặc danh sách việc nhỏ; hoàn thành thì Bông ăn mừng | Nên có |
| 7 | Tính cách tùy chọn | Chọn 1 trong 4 kiểu khi nhận nuôi: động viên, nhõng nhẽo, mỉa mai nhẹ, bình tĩnh | Nên có |

**Luồng sử dụng lần đầu:**

1. Cài extension, Bông xuất hiện kèm hoạt ảnh chào.
2. Người dùng đặt tên cho Bông và chọn tính cách.
3. Bông hỏi 2-3 câu làm quen (làm nghề gì, hay thức khuya không) và ghi nhớ.
4. Từ giờ Bông tự nhắc và trò chuyện trong lúc người dùng làm việc.

**Nguyên tắc thiết kế:** Bông không được làm phiền. Mỗi ngày tối đa vài lần nhắc, có nút "yên lặng 1 giờ", và không bao giờ chắn nội dung trang.

## 3. Kiến trúc kỹ thuật và công nghệ

Extension chỉ lo hiển thị và hẹn giờ; lời gọi AI, ký ức và khóa API nằm ở backend để an toàn và kiểm soát được chi phí.

*Diagram: Extension chỉ hiển thị, mọi lời gọi AI và ký ức đi qua backend (kiến trúc hệ thống · 3 lớp, 8 thành phần)*

Một tin nhắn đi từ Bông trên trang tới API chat, được bổ sung ký ức, gửi cho model, qua bước kiểm duyệt rồi trả về.

**Công nghệ đề xuất:**

| Lớp | Lựa chọn | Lý do |
| --- | --- | --- |
| Extension | TypeScript, Manifest V3, Vite với WXT hoặc CRXJS | Làm quen nhanh, có sẵn chế độ phát triển nóng |
| Giao diện Bông | Sprite sheet và CSS animation trong Shadow DOM | Nhẹ, không đụng CSS của trang |
| Khung chat | Preact hoặc React | Nhỏ gọn, bạn đã quen hệ sinh thái |
| Backend | Node.js, TypeScript, Hono hoặc Fastify | Dùng chung kiểu dữ liệu với extension |
| Cơ sở dữ liệu | PostgreSQL và pgvector (Supabase hoặc Neon) | Một nơi cho dữ liệu thường và vector |
| Model AI | Model nhỏ qua API, đặt sau một lớp adapter riêng | Đổi nhà cung cấp mà không sửa nơi khác |
| Giám sát | Log có cấu trúc, Sentry | Biết lỗi và độ trễ khi có người dùng thật |
| CI/CD | GitHub Actions | Tự kiểm thử và deploy, đẹp cho CV |

**Lưu ý kỹ thuật quan trọng:**

- Service worker của Manifest V3 bị tắt khi không dùng, nên dùng chrome.alarms thay cho setInterval và lưu mọi trạng thái vào storage.
- Đặt giới hạn tốc độ và hạn mức mỗi người dùng ngay từ đầu để chi phí không vượt tầm.
- Nếu sau này muốn Bông ra khỏi trình duyệt, dùng Electron hoặc Tauri; không làm trong MVP.

## 4. Dữ liệu và hệ thống bộ nhớ AI

Bộ nhớ là điểm tạo chiều sâu cho dự án: Bông không chỉ trả lời, mà nhớ người dùng. Hệ thống có ba tầng.

| Tầng | Lưu gì | Lưu ở đâu | Dùng khi nào |
| --- | --- | --- | --- |
| Ngắn hạn | 10 tin nhắn gần nhất của phiên chat | Trình duyệt (chrome.storage.session) | Mỗi lần gọi AI |
| Dài hạn | Sự kiện về người dùng, ví dụ "hay thức khuya", "đang ôn thi" | PostgreSQL + vector (pgvector) | Lấy 5 sự kiện liên quan nhất cho mỗi câu hỏi |
| Trạng thái thú cưng | Tâm trạng, năng lượng, điểm thân thiết, cấp độ | PostgreSQL, bản sao trong trình duyệt | Quyết định hoạt ảnh và giọng nói |

**Các bảng chính:**

| Bảng | Trường chính |
| --- | --- |
| users | id, email hoặc mã ẩn danh, ngày tạo, cài đặt nhắc nhở |
| pets | id, user\_id, tên, tính cách, cấp độ, xp, tâm trạng, lần cuối online |
| memories | id, pet\_id, nội dung, vector, độ quan trọng 1-5, ngày tạo, lần cuối được dùng |
| messages | id, pet\_id, vai trò, nội dung, thời gian (xóa sau 30 ngày) |
| events | id, pet\_id, loại sự kiện (nhắc được làm, bị hoãn, xong việc), thời gian |

**Quy trình ghi nhớ:**

1. Khi cuộc trò chuyện kết thúc (người dùng im 5 phút), gọi một model nhỏ để rút ra tối đa 3 sự kiện dạng JSON.
2. So sánh vector với sự kiện cũ: giống trên 0,9 thì cập nhật thay vì thêm mới.
3. Gán độ quan trọng; sự kiện ít quan trọng và lâu không dùng sẽ bị gộp hoặc xóa mỗi tuần.
4. Khi chat, lấy sự kiện theo độ giống và độ mới, đưa vào prompt.

Người dùng phải xem và xóa được từng sự kiện Bông nhớ. Đây vừa là yêu cầu riêng tư, vừa là tính năng được lòng người dùng.

## 5. Tính cách thú cưng và thiết kế prompt

Mỗi prompt gửi đi gồm 4 khối ghép lại, để tính cách và trí nhớ thay đổi mà không phải viết lại toàn bộ.

| Khối | Nội dung |
| --- | --- |
| Vai trò | Bông là ai, nói giọng nào, xưng hô ra sao |
| Trạng thái | Tâm trạng, năng lượng, cấp độ, bao lâu rồi chưa gặp người dùng |
| Ký ức | 5 sự kiện lấy từ bộ nhớ dài hạn |
| Quy tắc | Trả lời tối đa 2 câu, tiếng Việt, không phá vai, không đưa lời khuyên y tế |

**Bốn tính cách MVP:**

| Tính cách | Cách nói | Ví dụ khi nhắc uống nước |
| --- | --- | --- |
| Động viên | Ấm áp, hay khen | "Cố lên nào, một ly nước nữa là xong buổi sáng rồi!" |
| Nhõng nhẽo | Đáng yêu, hay đòi chú ý | "Bông khát quá à, bạn uống nước cùng Bông đi mà!" |
| Mỉa mai nhẹ | Hài hước, không gay gắt | "Ngồi 3 tiếng rồi mà ly nước vẫn nguyên, kỷ lục đấy." |
| Bình tĩnh | Ngắn gọn, điềm đạm | "Đến giờ uống nước rồi. Nghỉ một chút nhé." |

**Khung prompt (rút gọn):**

```text
Bạn là {pet_name}, thú cưng ảo của {user_name}. Tính cách: {persona}.
Trạng thái hiện tại: {mood}, năng lượng {energy}/10, đã {days} ngày bên nhau.
Điều bạn nhớ về người dùng:
{memories}
Quy tắc: trả lời tối đa 2 câu, tiếng Việt, giữ đúng tính cách,
không đưa lời khuyên y tế hay tài chính, không giả vờ là người thật.
```

**Tiết kiệm chi phí:** các câu nhắc nhở (uống nước, nghỉ mắt, ngủ gật) viết sẵn khoảng 20 câu cho mỗi tính cách và loại nhắc, chọn ngẫu nhiên, không gọi AI. Chỉ trò chuyện mới gọi model.

**Cách kiểm tra chất lượng:** soạn bộ 30 câu hỏi mẫu (chào hỏi, than mệt, hỏi vu vơ, thử phá vai) và chạy lại sau mỗi lần sửa prompt để so sánh. Đây là điểm đáng kể trong phỏng vấn.

## 6. Lộ trình 6 tuần chi tiết

Sau mỗi hai tuần có một cổng kiểm tra; chưa qua cổng thì sửa tiếp chứ không thêm tính năng mới.

*Diagram: Sáu tuần, ba cổng kiểm tra: chưa đạt cổng thì sửa tiếp (lộ trình 6 tuần · 3 cổng kiểm tra)*

Mỗi cổng là điểm dừng để quyết định: đủ tốt thì đi tiếp, chưa thì dồn thời gian vào phần đang làm.

**Nếu bị trễ:** bỏ kỹ năng tóm tắt trang ở tuần 5 và giữ nguyên ba cổng. Phần tiến hóa và đồ trang trí (mục 7) chỉ làm sau tuần 6, khi đã có số liệu quay lại.

## 7. Giữ chân người dùng

Rủi ro lớn nhất là người dùng thấy Bông dễ thương rồi bỏ sau 3 ngày. Giải pháp là ba lớp giữ chân, làm sau MVP lõi và chỉ thêm khi vòng lặp cơ bản đã chạy.

| Lớp | Cơ chế | Vì sao giữ chân | Công làm |
| --- | --- | --- | --- |
| Gắn bó | Điểm thân thiết tăng khi trò chuyện, làm xong việc, quay lại hằng ngày | Người dùng thấy mối quan hệ lớn lên | Thấp |
| Tiến hóa | 4 giai đoạn: Trứng, Con non, Thiếu niên, Trưởng thành; mỗi giai đoạn đổi ngoại hình | Có mục tiêu dài hạn | Trung bình (cần vẽ thêm) |
| Đồ trang trí | Mũ, kính, đồ chơi mở khóa theo cấp, chỉ mang tính thẩm mỹ | Cá nhân hóa, đáng khoe | Trung bình |
| Kỹ năng | Tóm tắt trang đang đọc, đặt hẹn giờ Pomodoro, ghi chú nhanh, nhắc việc theo lời nói | Có ích thật nên không bị gỡ | Trung bình đến cao |

**Quy tắc vòng lặp hằng ngày:**

- Quay lại mỗi ngày thì nhận điểm thân thiết, nhưng bỏ lỡ một ngày **không bị phạt**: Bông chỉ "nhớ bạn" chứ không giận hay ốm.
- Mỗi tuần có một mục tiêu nhỏ (ví dụ uống đủ nước 5 ngày) và một phần thưởng.
- Lời chào đầu ngày dựa trên ký ức, ví dụ hỏi thăm việc người dùng nhắc hôm qua. Đây là khoảnh khắc làm người dùng thấy Bông thật sự nhớ.

**Thứ tự ưu tiên khi làm:** kỹ năng "tóm tắt trang" trước (giá trị thật cao nhất), rồi điểm thân thiết, rồi đồ trang trí, cuối cùng mới tiến hóa vì tốn công vẽ nhất.

## 8. Chi phí vận hành và hướng kiếm tiền

Chi phí chính là gọi AI cho phần trò chuyện và trích xuất ký ức. Các con số dưới đây là hướng ước lượng, cần đối chiếu bảng giá hiện hành của nhà cung cấp model trước khi chốt.

| Khoản | Cách kiểm soát |
| --- | --- |
| Gọi model trò chuyện | Dùng model nhỏ và rẻ; giới hạn 30 tin nhắn mỗi ngày cho gói miễn phí; cắt ký ức đưa vào prompt ở mức 5 sự kiện |
| Trích xuất ký ức | Chỉ chạy một lần sau mỗi cuộc trò chuyện, không chạy sau mỗi tin nhắn |
| Nhắc nhở | Câu viết sẵn, không tốn chi phí AI |
| Máy chủ và database | Bắt đầu bằng gói miễn phí hoặc rẻ nhất (Supabase, Neon, Fly.io, Railway) |
| Chrome Web Store | Phí nhà phát triển một lần, khoảng 5 USD (kiểm tra lại khi đăng ký) |

**Công thức theo dõi:** chi phí mỗi người dùng mỗi ngày = (số tin nhắn × token trung bình × giá) + chi phí trích xuất ký ức. Ghi số này vào bảng theo dõi từ tuần 3 để biết khi nào cần giới hạn.

**Hướng kiếm tiền (chỉ thử khi đã có người dùng giữ lại):**

| Gói | Nội dung | Giá gợi ý |
| --- | --- | --- |
| Miễn phí | 1 thú cưng, 30 tin nhắn mỗi ngày, 2 tính cách | 0 đồng |
| Plus | Không giới hạn tin nhắn hợp lý, 4 tính cách, ký ức dài hơn, đồng bộ nhiều máy, bộ đồ trang trí | 29.000-49.000 đồng mỗi tháng (cần thử với người dùng thật) |

Các hướng phụ: gói đồ trang trí theo mùa (Tết, Giáng sinh), phiên bản cho nhóm hoặc trường học.

Với mục tiêu CV, doanh thu không phải thước đo chính. Một bảng chi phí mỗi người dùng và kế hoạch giới hạn chi phí đã đủ gây ấn tượng.

## 9. Quyền riêng tư, an toàn và tuân thủ store

Extension chạy trên mọi trang web nên niềm tin của người dùng là điều kiện sống còn. Nguyên tắc: xin quyền ít nhất, không đọc trang nếu người dùng không yêu cầu.

**Quyền trình duyệt (Manifest V3):**

| Quyền | Dùng để | Ghi chú |
| --- | --- | --- |
| storage | Lưu cài đặt và trạng thái | Cần |
| alarms | Hẹn giờ nhắc nhở | Cần |
| idle | Biết người dùng nhàn rỗi | Cần |
| notifications | Nhắc khi tab không hiển thị | Tùy chọn |
| activeTab | Đọc trang hiện tại khi bấm "tóm tắt" | Chỉ khi người dùng bấm |

Tránh xin quyền đọc mọi trang (host permissions rộng) nếu có thể; quyền rộng làm tăng nguy cơ bị từ chối khi duyệt và làm người dùng e ngại.

**Quy tắc dữ liệu:**

- Không bao giờ để khóa API trong extension; mọi lời gọi AI đi qua backend của bạn.
- Nội dung trang chỉ gửi đi khi người dùng chủ động dùng kỹ năng tóm tắt, và không lưu lại.
- Không đưa nội dung trò chuyện vào công cụ phân tích; chỉ ghi số liệu ẩn danh (số tin nhắn, số lần nhắc được làm).
- Người dùng xem, sửa, xóa từng ký ức và xóa toàn bộ tài khoản bằng một nút.
- Viết chính sách quyền riêng tư bằng ngôn ngữ dễ hiểu và công khai trước khi nộp lên store.

**An toàn khi trò chuyện:** nếu người dùng nói về chuyện nặng nề (kiệt sức, buồn kéo dài, muốn tự làm đau mình), Bông thoát khỏi vai, trả lời nghiêm túc, và gợi ý nói chuyện với người thân hoặc chuyên gia. Bông không giả vờ là người thật và không thay thế sự hỗ trợ tâm lý. Nên có một bước kiểm tra riêng ở backend trước khi trả lời.

**Độ tuổi:** ghi rõ đối tượng chính là người từ 16 tuổi trở lên và không thu thập thông tin không cần thiết.

## 10. Rủi ro và cách giảm thiểu

| Rủi ro | Mức độ | Cách giảm |
| --- | --- | --- |
| Dễ thương nhưng thiếu chiều sâu, người dùng bỏ sau vài ngày | Cao | Làm bộ nhớ dài hạn và kỹ năng thực dụng (tóm tắt trang) từ sớm; đo tỷ lệ quay lại sau 1 ngày và 7 ngày |
| Chi phí AI tăng nhanh | Cao | Model nhỏ, giới hạn tin nhắn, nhắc nhở viết sẵn, theo dõi chi phí mỗi người dùng từ tuần 3 |
| Chrome Web Store duyệt chậm hoặc từ chối | Trung bình | Nộp bản đầu ở đầu tuần 5, xin quyền tối thiểu, có chính sách quyền riêng tư, chuẩn bị ảnh và mô tả đúng quy định |
| Làm phiền người dùng | Trung bình | Giới hạn số lần nhắc mỗi ngày, có nút yên lặng, không chắn nội dung trang |
| Làm hoạt ảnh tốn thời gian | Trung bình | Chỉ 1 nhân vật và 6 trạng thái ở MVP; dùng asset có giấy phép rõ ràng hoặc thuê họa sĩ cho phần đã chốt |
| Bộ nhớ AI ghi sai hoặc bịa | Trung bình | Chỉ lưu điều người dùng nói trực tiếp; cho xem, sửa, xóa; kiểm tra bằng bộ câu hỏi mẫu |
| Mất động lực giữa chừng | Trung bình | Chia mốc nhỏ hằng tuần, cho 3 người bạn dùng thử từ tuần 2 để có phản hồi |
| Prompt bị lợi dụng để Bông nói nội dung không phù hợp | Thấp đến trung bình | Quy tắc cứng trong prompt, kiểm tra đầu ra ở backend, giới hạn độ dài |

## 11. Cách trình bày trên CV và demo

**Dòng mô tả mẫu trên CV** (điền số thật sau khi có dữ liệu):

```text
PawPal - Thú cưng ảo AI cho Chrome | TypeScript, React, Node.js, PostgreSQL (pgvector), LLM API
- Thiết kế bộ nhớ 3 tầng giúp thú cưng nhớ người dùng, giữ chi phí dưới X đồng mỗi người dùng mỗi ngày
- Triển khai backend proxy AI có giới hạn tốc độ, cache và kiểm duyệt đầu ra
- X người dùng thử, Y% quay lại sau 7 ngày
```

**Số liệu cần thu từ đầu** (không ghi nội dung chat):

| Số liệu | Dùng để nói gì |
| --- | --- |
| Tỷ lệ quay lại ngày 1 và ngày 7 | Sản phẩm có giữ được người dùng |
| Số tin nhắn mỗi người dùng mỗi ngày | Mức độ tương tác |
| Độ trễ phản hồi trung vị và p95 | Chất lượng kỹ thuật |
| Chi phí AI mỗi người dùng mỗi ngày | Tư duy kiểm soát chi phí |
| Tỷ lệ nhắc nhở được làm | Giá trị thật của sản phẩm |

**Bộ tài liệu để đưa nhà tuyển dụng:**

- Repo GitHub gọn gàng, README có GIF demo 15-20 giây, sơ đồ kiến trúc, hướng dẫn chạy trong 5 phút.
- Link cài đặt từ Chrome Web Store hoặc file zip cài thử.
- Một trang giới thiệu đơn giản (landing page) có video ngắn.
- Bài viết ngắn về một quyết định kỹ thuật khó, ví dụ thiết kế bộ nhớ hoặc kiểm soát chi phí.

**Ba câu chuyện kỹ thuật nên chuẩn bị cho phỏng vấn:**

1. Vì sao chọn bộ nhớ ba tầng và cách chống ghi nhớ sai.
2. Cách giữ chi phí AI thấp mà trải nghiệm không giảm.
3. Cách xin quyền tối thiểu cho extension và bảo vệ dữ liệu người dùng.

## 12. Việc làm ngay trong 7 ngày đầu

Mục tiêu cuối ngày 7: Bông hiện trên trang, biết ngủ, biết nhắc, và trả lời được một câu chat qua backend của bạn.

- [ ] Ngày 1: chốt tên, 4 tính cách, tạo repo; dựng Vite + TypeScript + manifest V3 chạy được extension rỗng
- [x] Ngày 2: chèn khung Bông vào trang bằng content script và Shadow DOM (tránh đụng CSS của trang); làm kéo thả
- [x] Ngày 3: làm máy trạng thái hoạt ảnh (đứng, đi, ngủ, vui) với sprite tạm
- [ ] Ngày 4: phát hiện nhàn rỗi bằng chrome.idle và sự kiện chuột/phím; nhắc nhở bằng chrome.alarms
- [ ] Ngày 5: dựng backend khung (Node.js, một endpoint chat, proxy gọi model, kiểm tra sức khỏe) và deploy bản đầu
- [ ] Ngày 6: nối khung chat với backend, viết prompt phiên bản 1, thử 10 câu hỏi mẫu
- [ ] Ngày 7: cho 3 người bạn dùng thử, ghi lại phản hồi, viết ghi chú tiến độ tuần 1

**Chọn trước khi bắt đầu:** ngôn ngữ backend (đề xuất Node.js + TypeScript để dùng chung kiểu dữ liệu với extension), nhà cung cấp model, và nơi host (Fly.io, Railway hoặc VPS). Nếu bạn đã quen công cụ nào thì dùng công cụ đó cho nhanh.

## 13. Mở rộng: thú cưng ảo giống thú cưng thật từ ảnh

Người dùng tải ảnh thú cưng của mình (chó, mèo, rùa, cá...) và Bông trở thành bản ảo trông giống con vật đó, mang tên và thói quen của nó. Tính năng này làm sau Cổng 3, trong tuần 7 đến 12, vì vòng lặp cơ bản phải chạy ổn trước.

**Kỳ vọng cần chốt:** làm "giống đến mức chủ nhận ra", không phải "y hệt từng sợi lông". Hoạt ảnh cần cùng một nhân vật qua nhiều tư thế (đứng, đi, ngủ, vui, buồn, ăn), và AI tạo ảnh thường khó giữ một nhân vật nhất quán qua từng khung hình. Tiêu chí đề xuất: ít nhất 7 trong 10 chủ thú cưng nhận ra con của mình ngay lần xem đầu.

**Ba cách làm:**

| Cách | Hoạt động | Ưu | Nhược | Dùng cho |
| --- | --- | --- | --- | --- |
| 1. Mẫu có sẵn, tô theo ảnh | Vẽ sẵn mẫu nhiều lớp cho từng loài (thân, tai, đuôi, hoa văn, mắt); AI đọc ảnh để lấy loài, màu, hoa văn rồi tô vào mẫu | Hoạt ảnh nhất quán, rẻ, dễ kiểm soát | Giống ở mức đặc điểm chính | Nhân vật chuyển động (chọn cho MVP) |
| 2. AI vẽ chân dung hoạt hình | Model tạo ảnh từ ảnh, ra một ảnh đại diện phong cách hoạt hình | Ấn tượng, dễ chia sẻ | Tốn chi phí mỗi lần, chỉ ra ảnh tĩnh | Ảnh đại diện, sticker, thẻ chia sẻ |
| 3. AI sinh toàn bộ sprite | Sinh từng tư thế từ ảnh | Giống nhất nếu thành công | Khó nhất quán, tốn kém, khó sửa lỗi | Nghiên cứu về sau |

Chọn cách 1 cho nhân vật chuyển động và cách 2 cho ảnh đại diện và đồ chia sẻ.

**Luồng xử lý:**

1. Trình duyệt thu nhỏ ảnh và xóa dữ liệu vị trí (EXIF) trước khi gửi.
2. Backend kiểm tra ảnh có đúng một con vật, không có người, không nội dung không phù hợp.
3. Tách con vật khỏi nền.
4. Model thị giác đọc ảnh và trả JSON theo khuôn cố định (loài, màu chính và phụ, hoa văn, kiểu tai, độ dài đuôi).
5. Tính bảng màu trực tiếp từ pixel (k-means), để màu không phụ thuộc vào lời mô tả của model.
6. Ghép tham số vào mẫu của loài, dựng bản xem trước ngay trong extension.
7. Người dùng chỉnh bằng thanh trượt (màu, hoa văn, tai) rồi xác nhận.
8. Lưu cấu hình ngoại hình, xóa ảnh gốc.

Cấu hình ngoại hình là một JSON nhỏ lưu cùng thú cưng, ví dụ:

```json
{
  "species": "cat",
  "baseColor": "#c98b4a",
  "secondaryColor": "#f4ead8",
  "pattern": "tabby",
  "earType": "pointed",
  "tail": "long",
  "eyeColor": "#7aa84a",
  "markings": ["white_chest", "white_paws"]
}
```

**Loài hỗ trợ và thứ tự làm:**

| Thứ tự | Loài | Độ khó | Tham số ngoại hình chính |
| --- | --- | --- | --- |
| 1 | Mèo | Trung bình | Màu lông, hoa văn (vằn, đốm, hai màu), tai, màu mắt |
| 2 | Chó | Trung bình đến cao | Màu lông, đốm, tai dựng hay cụp, mõm, kích thước, độ dài lông |
| 3 | Rùa | Thấp | Màu và hoa văn mai, màu da |
| 4 | Cá | Thấp | Màu thân, vây, đuôi, hoa văn |
| Sau | Hamster, thỏ, chim | Mỗi loài thêm một mẫu | Tùy loài |

Chó có hình dáng đa dạng nhất, nên có thể cần ba mẫu thân (nhỏ, vừa, lớn) để giống hơn.

**Công nghệ gợi ý:**

| Bước | Gợi ý | Ghi chú |
| --- | --- | --- |
| Dựng và chuyển động | Sprite nhiều lớp tô màu bằng SVG hoặc Canvas, hoặc Rive (công cụ hoạt ảnh có máy trạng thái) | Chọn trước khi vẽ mẫu vì ảnh hưởng cách vẽ |
| Tách nền | Model tách nền mã nguồn mở chạy ở backend, hoặc dịch vụ API | Thử trên ảnh thú cưng thật, lông xù hay bị lỗi viền |
| Đọc thuộc tính | Model thị giác trả JSON theo schema | Kiểm tra bằng 20 ảnh đã có đáp án |
| Bảng màu | k-means trong không gian màu Lab | Chạy trên pixel đã tách nền |
| Chân dung hoạt hình | Model tạo ảnh từ ảnh | Đọc điều khoản dùng thương mại của model trước khi chọn |

**Gắn với phần còn lại của hệ thống:**

- Bông lấy tên thú cưng thật. Người dùng nhập vài đặc điểm ("hay ngủ trưa", "sợ máy hút bụi") và chúng vào bộ nhớ dài hạn ngay từ đầu, nên lời chào đầu tiên đã mang dấu ấn riêng.
- Mô tả của chủ có thể gợi ý tính cách mặc định ở mục 5.
- Ngoại hình là một trường thêm vào bảng pets; không lưu ảnh.

**Quyền riêng tư và chi phí:**

- Ảnh chỉ dùng để xử lý và xóa ngay sau khi người dùng xác nhận; chỉ giữ JSON ngoại hình. Màn hình tải ảnh và chính sách quyền riêng tư nói rõ ảnh có thể được gửi tới dịch vụ AI bên thứ ba để xử lý.
- Chặn ảnh có người và ảnh không phải động vật.
- Tạo ảnh tốn hơn chat nhiều: gói miễn phí được 1 lần tạo kèm vài lần chỉnh tay, tạo lại nhiều lần thuộc gói Plus. Lưu kết quả để không phải tạo lại.

**Thú cưng đã mất:** nhiều người sẽ tạo bản ảo cho con vật đã qua đời. Với thú cưng tạo từ ảnh thật, không dùng cơ chế buồn, ốm hay đói; Bông chỉ vui, ngủ và nhớ. Lời lẽ dịu dàng, và Bông không giả vờ là chính con vật đó mà là một bản ảo lấy cảm hứng từ nó.

**Kế hoạch tuần 7 đến 12:**

1. **Tuần 7, thử nghiệm:** chạy 20 ảnh của bạn bè qua kiểm tra, tách nền, đọc thuộc tính và bảng màu; ghi tỷ lệ đúng loài và màu chính. Chưa đạt thì đổi model hoặc đổi cách trước khi vẽ gì.
2. **Tuần 8 và 9, mèo và chó:** vẽ mẫu mỗi loài với 6 trạng thái và các lớp tô màu; làm màn hình xem trước và chỉnh tay.
3. **Tuần 10, luồng tải ảnh:** tải ảnh an toàn, giới hạn lượt, lưu JSON ngoại hình, đưa tên và đặc điểm vào bộ nhớ.
4. **Tuần 11, mở rộng:** thêm rùa và cá, chân dung hoạt hình và thẻ chia sẻ.
5. **Tuần 12, kiểm chứng:** cho 10 chủ thú cưng dùng thử, đo tỷ lệ nhận ra (mục tiêu 7 trên 10), sửa, cập nhật README và GIF demo.

**Vì sao đáng làm:** chủ thú cưng rất gắn bó với con vật của mình nên dễ chia sẻ và sẵn sàng trả tiền cho phiên bản cá nhân hóa. Với CV, tính năng này gộp thị giác máy tính, mô hình sinh ảnh và thiết kế sản phẩm trong một dự án.
