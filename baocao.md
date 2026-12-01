HỌC VIỆN CÔNG NGHỆ BƯU CHÍNH VIỄN THÔNG
VIỆN KHOA HỌC KĨ THUẬT BƯU ĐIỆN


  
MÔN HỌC: PHÁT TRIỂN HỆ THỐNG PHÂN TÁN
Đề tài: XÂY DỰNG HỆ THỐNG QUẢN LÝ KHO HÀNG NHIỀU CHI NHÁNH KẾT HỢP PHÂN TÍCH, DỰ BÁO NHU CẦU VÀ TỐI ƯU ĐIỀU CHUYỂN HÀNG HÓA GIỮA CÁC KHO

Giảng viên hướng dẫn	: Đặng Anh Tuấn
Sinh viên	: Phạm Nguyễn Cường - B23DCCC027
	: Nguyễn Trọng Đông - B23DCCC039
	: Bùi Nam Phương - B23DCCC135
	: Vũ Đức Trọng – B23DCCC163
	: Nguyễn Khắc Tùng Dương -B23DCCC043




HaNoi, 2026
BẢNG PHÂN CHIA CÔNG VIỆC
STT	Họ và tên	MSV	Nhiệm vụ
1	Nguyễn Trọng Đông	B23DCCC039	Phân tích yêu cầu, thiết kế kiến trúc hệ thống; lập trình đăng nhập, phân quyền và kết nối cơ sở dữ liệu.
2	Nguyễn Khắc Tùng Dương	B23DCCC043	Khảo sát nghiệp vụ, vẽ BFD, DFD; lập trình các chức năng quản lý sản phẩm và truy vấn dữ liệu.
3	Phạm Nguyễn Cường	B23DCCC029	Thiết kế cơ sở dữ liệu, ERD, mô hình quan hệ; triển khai PostgreSQL và Docker cho các chi nhánh.
4	Bùi Nam Phương	B23DCCC135	Xây dựng chức năng quản lý kho, nhập, xuất, kiểm kê và tồn kho.
5	Vũ Đức Trọng	B23DCCC163	Xây dựng chức năng điều chuyển hàng hóa, đồng bộ dữ liệu bằng Kafka và xử lý giao dịch Saga.

 
MỤC LỤC

LỜI NÓI ĐẦU	1
CHƯƠNG 1. GIỚI THIỆU ĐỀ TÀI	2
1.1. Giới thiệu đề tài	2
1.2. Lý do chọn đề tài	3
1.3. Mục tiêu của đề tài	4
1.4. Đối tượng và phạm vi thực hiện	5
1.4.1. Đối tượng thực hiện	5
1.4.2. Phạm vi thực hiện	6
1.5. Phương pháp thực hiện	7
1.6. Công nghệ sử dụng	9
1.6.1 PostgreSQL – Hệ quản trị cơ sở dữ liệu	9
1.6.2. Docker và Docker Compose – Công cụ triển khai hệ thống	9
1.6.3. Apache Kafka – Nền tảng truyền tải và trao đổi dữ liệu	9
1.6.4. Node.js và Express – Công nghệ phát triển Backend	9
1.6.5. React – Công nghệ phát triển Frontend	9
1.6.6. Python – Ngôn ngữ xử lý và phân tích dữ liệu	10
1.6.7. Các thư viện hỗ trợ xử lý dữ liệu và học máy	10
CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG	11
2.1. Khảo sát hiện trạng và mô tả bài toán	11
2.1.1. Hiện trạng quản lý kho tại các chi nhánh	11
2.1.2. Quy trình nhập, xuất và quản lý tồn kho	12
2.2. Phân tích yêu cầu hệ thống	20
2.2.1. Yêu cầu chức năng	21
2.2.2. Yêu cầu phi chức năng	22
2.3. Phân tích nghiệp vụ hệ thống	26
2.3.1. Quy trình đăng nhập và phân quyền	26
2.3.2. Quy trình nhập kho	27
2.3.3. Quy trình xuất kho	27
2.3.4. Quy trình phê duyệt phiếu xuất	28
2.3.5. Quy trình kiểm tra và cập nhật tồn kho	28
2.3.6. Quy trình điều chuyển hàng hóa	29
2.3.7. Quy trình phân tích và dự báo	30
2.4. Phân tích chức năng hệ thống	31
2.4.1. Biểu đồ phân cấp chức năng BFD	31
2.4.2. Biểu đồ ngữ cảnh DFD	32
2.4.3. DFD mức ngữ cảnh	33
2.4.4. Biểu đồ Use Case tổng quát	38
2.4.5. Đặc tả các Use Case chính	39
2.5. Thiết kế kiến trúc hệ thống phân tán	44
2.5.1. Kiến trúc tổng thể	44
2.5.2. Các thành phần tại mỗi chi nhánh	44
2.5.3. Máy chủ cơ sở dữ liệu trung tâm	45
2.5.4. Backend và Frontend	46
2.5.5. Luồng trao đổi dữ liệu giữa các thành phần	47
2.6. Thiết kế cơ sở dữ liệu	49
2.6.1. Thiết kế cơ sở dữ liệu tại các chi nhánh	49
2.6.2. Thiết kế cơ sở dữ liệu trung tâm	51
2.6.3. Sơ đồ ERD	52
2.7. Thiết kế cơ chế đồng bộ dữ liệu	55
2.7.1. Luồng dữ liệu từ chi nhánh về trung tâm	55
2.7.2. Phương thức gửi và tiếp nhận dữ liệu	57
2.7.3. Kiểm tra và xử lý dữ liệu trùng lặp	57
2.7.4. Ghi nhận trạng thái đồng bộ	58
2.7.5. Xử lý khi xảy ra lỗi kết nối	59
2.8. Thiết kế cơ chế xử lý giao dịch Saga	60
2.8.1. Các trạng thái giao dịch	60
2.8.2. Quy trình thực hiện giao dịch	60
2.8.3. Cơ chế theo dõi tiến trình	63
2.8.4. Xử lý lỗi và bù trừ giao dịch	63
CHƯƠNG 3. XÂY DỰNG VÀ TRIỂN KHAI HỆ THỐNG	66
3.1. Môi trường và công cụ triển khai	66
3.1.1. Cấu hình máy tính và môi trường phát triển	66
3.1.2. Các công nghệ sử dụng	66
3.1.3. Cấu hình Docker	67
3.1.4. Cấu hình các cơ sở dữ liệu	71
3.2. Triển khai cơ sở dữ liệu	72
3.2.1. Triển khai PostgreSQL trung tâm (warehouse_central)	72
3.2.2. Triển khai PostgreSQL Hà Nội, Đà Nẵng và TP. Hồ Chí Minh	72
3.2.3. Tạo bảng, ràng buộc và chỉ mục	73
3.2.4. Kiểm tra kết nối giữa các cơ sở dữ liệu	74
3.3. Xây dựng Backend	75
3.3.1. Xây dựng cấu trúc dự án	75
3.3.2. Xây dựng kết nối cơ sở dữ liệu và bộ định tuyến đa CSDL (dbSelector)	75
3.3.3. Chi tiết các nhóm API nghiệp vụ lõi	76
3.4. Xây dựng Frontend	78
3.5. Xây dựng cơ chế đồng bộ dữ liệu (Transactional Outbox)	79
3.7. Xây dựng phân hệ Data Warehouse	80
3.8. Xây dựng phân hệ Data Mining	80
3.8.1. Chuẩn bị dữ liệu và kỹ thuật đặc trưng (Feature Engineering)	80
3.8.2. Xây dựng mô hình dự báo nhu cầu (Demand Forecasting)	80
3.8.3. Phân loại hàng hóa theo ma trận ABC-XYZ	81
3.8.4. Thuật toán gợi ý điều chuyển liên kho tối ưu	81
3.9. Tích hợp và hoàn thiện hệ thống	82
CHƯƠNG 4. KIỂM THỬ VÀ ĐÁNH GIÁ HỆ THỐNG	83
4.1. Môi trường và dữ liệu kiểm thử	83
4.1.1. Môi trường triển khai	83
4.1.2. Dữ liệu kiểm thử	83
4.1.3. Các trường hợp kiểm thử	84
4.2. Kiểm thử các chức năng quản lý kho	85
4.2.1. Kiểm thử nhập kho	85
4.2.2. Kiểm thử xuất kho	85
4.2.3. Kiểm thử phê duyệt phiếu	86
4.2.4. Kiểm thử cập nhật tồn kho	86
4.2.5. Kiểm thử quản lý sản phẩm	87
4.3. Kiểm thử hệ thống phân tán	87
4.3.1. Kiểm tra hoạt động của từng chi nhánh	87
4.3.2. Kiểm tra kết nối với trung tâm	88
4.3.3. Kiểm tra trao đổi dữ liệu	88
4.3.4. Kiểm tra dữ liệu sau đồng bộ	88
4.4. Kiểm thử cơ chế đồng bộ	89
4.4.1. Kiểm thử đồng bộ dữ liệu thành công	89
4.4.2. Kiểm thử dữ liệu trùng lặp	89
4.4.3. Kiểm thử mất kết nối	90
4.4.4. Kiểm thử đồng bộ lại sau khi kết nối được khôi phục	90
4.5. Kiểm thử giao dịch điều chuyển	90
4.5.1. Giao dịch thành công	90
4.5.2. Giao dịch không đủ hàng	91
4.5.3. Giao dịch bị từ chối	91
4.5.5. Giao dịch xảy ra lỗi giữa các bước	92
4.5.6. Kiểm tra cơ chế Saga và bù trừ	92
4.6. Kiểm thử phân hệ phân tích và dự báo	93
4.6.1. Kiểm tra dữ liệu Bronze – Silver – Gold	93
4.6.2. Kiểm tra kết quả tổng hợp	94
4.6.3. Đánh giá độ chính xác mô hình dự báo	94
4.6.4. Kiểm tra đề xuất điều chuyển	95
4.7. Đánh giá kết quả	95
4.7.1. Kết quả đạt được	95
4.7.2. Các chức năng hoạt động tốt	95
4.7.3. Những vấn đề còn tồn tại	96
4.7.4. Hạn chế của hệ thống	96
CHƯƠNG 5. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN	98
5.1. Kết quả đạt được	98
5.2. Hạn chế	99
5.3. Hướng phát triển	100

 

LỜI NÓI ĐẦU
Trong bối cảnh công nghệ thông tin ngày càng phát triển, việc ứng dụng các hệ thống thông tin vào hoạt động quản lý và vận hành doanh nghiệp đang trở thành một nhu cầu thiết yếu. Đặc biệt, đối với các doanh nghiệp có nhiều chi nhánh và kho hàng phân bố tại các khu vực khác nhau, công tác quản lý hàng hóa, kiểm soát tồn kho và điều phối hàng hóa giữa các kho đóng vai trò quan trọng trong việc nâng cao hiệu quả hoạt động.
Tuy nhiên, việc quản lý kho tại nhiều chi nhánh thường gặp phải một số khó khăn như dữ liệu phân tán, thông tin tồn kho chưa được cập nhật đồng bộ, khó kiểm soát tình trạng hàng hóa trên toàn hệ thống và chưa có phương pháp dự báo nhu cầu hiệu quả. Điều này có thể dẫn đến tình trạng một kho bị thiếu hàng trong khi kho khác lại tồn đọng hàng hóa, gây lãng phí nguồn lực và ảnh hưởng đến hoạt động kinh doanh.
Xuất phát từ những vấn đề trên, nhóm chúng em lựa chọn đề tài “Xây dựng hệ thống quản lý kho hàng nhiều chi nhánh kết hợp phân tích, dự báo nhu cầu và tối ưu điều chuyển hàng hóa giữa các kho” trong khuôn khổ học phần Phát triển hệ thống phân tán.
Đề tài tập trung xây dựng hệ thống quản lý kho hoạt động trên mô hình nhiều chi nhánh, trong đó mỗi chi nhánh sử dụng một cơ sở dữ liệu riêng và kết nối với cơ sở dữ liệu trung tâm thông qua cơ chế trao đổi, đồng bộ dữ liệu. Bên cạnh các chức năng quản lý hàng hóa, nhập kho, xuất kho và kiểm soát tồn kho, hệ thống còn tích hợp các chức năng phân tích dữ liệu, dự báo nhu cầu hàng hóa và đề xuất phương án điều chuyển giữa các kho. Qua đó, hệ thống hướng đến việc hỗ trợ người quản lý đưa ra quyết định dựa trên dữ liệu, hạn chế tình trạng thiếu hụt hoặc dư thừa hàng hóa.
Trong quá trình thực hiện đề tài, nhóm đã vận dụng các kiến thức về hệ thống phân tán, cơ sở dữ liệu, lập trình ứng dụng và khai phá dữ liệu để phân tích, thiết kế và xây dựng hệ thống. Tuy nhiên, do thời gian thực hiện và kinh nghiệm còn hạn chế, sản phẩm khó tránh khỏi những thiếu sót về chức năng cũng như cách triển khai. Nhóm chúng em rất mong nhận được những ý kiến đóng góp và hướng dẫn từ giảng viên để có thể hoàn thiện đề tài tốt hơn.
Cuối cùng, nhóm chúng em xin chân thành cảm ơn giảng viên đã tận tình hướng dẫn, hỗ trợ và tạo điều kiện để nhóm hoàn thành đề tài này.
Nhóm chúng em xin chân thành cảm ơn!
CHƯƠNG 1. GIỚI THIỆU ĐỀ TÀI
1.1. Giới thiệu đề tài
Trong bối cảnh hoạt động kinh doanh ngày càng mở rộng, nhiều doanh nghiệp không chỉ có một kho hàng mà còn tổ chức hệ thống kho tại nhiều chi nhánh và khu vực khác nhau. Việc quản lý hàng hóa tại nhiều địa điểm đặt ra yêu cầu về khả năng theo dõi số lượng tồn kho, quản lý hoạt động nhập – xuất và kiểm soát quá trình luân chuyển hàng hóa giữa các kho. Nếu mỗi chi nhánh quản lý dữ liệu riêng lẻ, việc tổng hợp thông tin và nắm bắt tình hình hàng hóa trên toàn hệ thống sẽ gặp nhiều khó khăn, đặc biệt khi dữ liệu không được cập nhật kịp thời.
Xuất phát từ nhu cầu thực tế đó, nhóm lựa chọn thực hiện đề tài “Xây dựng hệ thống quản lý kho hàng nhiều chi nhánh kết hợp phân tích, dự báo nhu cầu và tối ưu điều chuyển hàng hóa giữa các kho”. Hệ thống được xây dựng nhằm hỗ trợ quản lý hoạt động kho hàng tại ba chi nhánh gồm Hà Nội, Đà Nẵng và Thành phố Hồ Chí Minh. Mỗi chi nhánh có cơ sở dữ liệu riêng để quản lý các nghiệp vụ phát sinh tại kho, đồng thời có khả năng trao đổi và đồng bộ dữ liệu với cơ sở dữ liệu trung tâm. Thông qua đó, hệ thống vừa đảm bảo việc quản lý dữ liệu tại từng chi nhánh, vừa hỗ trợ theo dõi và tổng hợp tình hình hoạt động của toàn bộ hệ thống kho.
Để đáp ứng yêu cầu quản lý tại nhiều địa điểm, đề tài ứng dụng mô hình hệ thống phân tán với các cơ sở dữ liệu được triển khai độc lập tại từng chi nhánh và một cơ sở dữ liệu trung tâm. Các thành phần trong hệ thống phối hợp với nhau thông qua cơ chế kết nối và trao đổi dữ liệu. Dữ liệu phát sinh từ các nghiệp vụ nhập kho, xuất kho và điều chỉnh tồn kho tại từng chi nhánh được xử lý tại cơ sở dữ liệu tương ứng, sau đó được đồng bộ về trung tâm để phục vụ việc tổng hợp và quản lý. Đối với hoạt động điều chuyển hàng hóa giữa các kho, hệ thống xây dựng quy trình theo dõi trạng thái giao dịch, từ khi tạo yêu cầu, phê duyệt, xuất hàng tại kho nguồn đến khi xác nhận nhận hàng tại kho đích. Qua đó, hạn chế tình trạng sai lệch dữ liệu và giúp kiểm soát quá trình điều chuyển giữa các chi nhánh.
Bên cạnh các chức năng quản lý kho thông thường, đề tài còn tích hợp phân hệ phân tích và dự báo nhu cầu hàng hóa. Dữ liệu từ các chi nhánh được thu thập và xử lý thông qua quy trình Bronze – Silver – Gold nhằm chuẩn hóa, tổng hợp và xây dựng dữ liệu phục vụ phân tích. Trên cơ sở dữ liệu lịch sử, hệ thống thực hiện phân tích tình hình nhập, xuất và tồn kho, đồng thời sử dụng các mô hình dự báo để ước lượng nhu cầu hàng hóa trong thời gian tiếp theo.
Từ kết quả phân tích và dự báo, hệ thống có thể xác định những mặt hàng có nguy cơ thiếu hụt hoặc dư thừa tại từng kho. Dựa trên số lượng tồn kho và nhu cầu dự kiến, hệ thống đưa ra các đề xuất điều chuyển hàng hóa từ kho có lượng hàng dư thừa đến kho có nhu cầu bổ sung. Những đề xuất này là cơ sở hỗ trợ người quản lý đưa ra quyết định điều chuyển phù hợp, góp phần hạn chế tình trạng thiếu hàng, tồn kho dư thừa và nâng cao hiệu quả sử dụng nguồn hàng trên toàn hệ thống.
Thông qua đề tài, nhóm hướng đến xây dựng một hệ thống quản lý kho có khả năng hoạt động trên nhiều chi nhánh, hỗ trợ trao đổi và đồng bộ dữ liệu giữa các nút, quản lý giao dịch điều chuyển hàng hóa và ứng dụng phân tích dữ liệu để hỗ trợ ra quyết định. Đây cũng là cơ hội để nhóm vận dụng các kiến thức về phát triển hệ thống phân tán vào giải quyết một bài toán quản lý thực tế.
1.2. Lý do chọn đề tài
Trong hoạt động quản lý kho hàng, đặc biệt đối với các doanh nghiệp có nhiều chi nhánh, việc kiểm soát số lượng hàng hóa và theo dõi tình hình hoạt động tại từng kho là một vấn đề quan trọng. Khi quy mô hoạt động mở rộng, số lượng sản phẩm và các giao dịch nhập, xuất ngày càng tăng, công tác quản lý trở nên phức tạp hơn. Nếu không có một hệ thống quản lý phù hợp, doanh nghiệp sẽ gặp nhiều khó khăn trong việc kiểm soát hàng hóa, tổng hợp dữ liệu và đưa ra quyết định điều phối nguồn hàng giữa các chi nhánh.
Thứ nhất, việc quản lý hàng hóa tại nhiều chi nhánh còn gặp nhiều khó khăn. Mỗi kho có thể phát sinh các hoạt động nhập hàng, xuất hàng và điều chỉnh tồn kho với số lượng giao dịch lớn. Nếu dữ liệu được quản lý riêng biệt hoặc cập nhật thủ công, người quản lý sẽ khó nắm bắt chính xác số lượng hàng hóa hiện có tại từng kho. Điều này có thể dẫn đến tình trạng thông tin tồn kho không chính xác, khó kiểm soát lịch sử giao dịch và mất nhiều thời gian khi cần tra cứu dữ liệu trên toàn hệ thống.
Thứ hai, việc tổng hợp và đồng bộ dữ liệu giữa các kho là một thách thức. Do các chi nhánh hoạt động tại những địa điểm khác nhau nên dữ liệu nghiệp vụ được phát sinh và lưu trữ tại các hệ thống riêng biệt. Khi cần tổng hợp tình hình tồn kho của toàn doanh nghiệp, việc thu thập dữ liệu từ từng chi nhánh có thể mất nhiều thời gian và không đảm bảo tính cập nhật. Bên cạnh đó, quá trình trao đổi dữ liệu giữa các kho và trung tâm còn có nguy cơ xảy ra lỗi kết nối, dữ liệu trùng lặp hoặc sai lệch nếu không có cơ chế đồng bộ và kiểm soát phù hợp.
Thứ ba, tình trạng dư thừa hàng hóa tại một số kho trong khi các kho khác lại thiếu hụt cùng mặt hàng gây ảnh hưởng đến hiệu quả hoạt động của doanh nghiệp. Chẳng hạn, kho Hà Nội có thể còn lượng hàng tồn lớn nhưng kho Đà Nẵng lại đang có nhu cầu bổ sung sản phẩm đó. Nếu không có khả năng theo dõi và so sánh số lượng tồn kho giữa các chi nhánh, doanh nghiệp có thể phải nhập thêm hàng trong khi nguồn hàng tại kho khác vẫn chưa được sử dụng hiệu quả. Điều này làm tăng chi phí lưu kho, chi phí nhập hàng và chi phí vận chuyển không cần thiết.
Thứ tư, cần xây dựng một hệ thống quản lý có khả năng kết hợp giữa quản lý tập trung và lưu trữ dữ liệu phân tán. Việc sử dụng cơ sở dữ liệu riêng tại từng chi nhánh giúp các kho chủ động quản lý hoạt động nghiệp vụ của mình. Đồng thời, cơ sở dữ liệu trung tâm có nhiệm vụ tiếp nhận và tổng hợp dữ liệu từ các chi nhánh, hỗ trợ người quản lý theo dõi tình hình hoạt động trên phạm vi toàn hệ thống. Cách tổ chức này phù hợp với đặc điểm của doanh nghiệp có nhiều kho hàng và tạo điều kiện mở rộng hệ thống khi số lượng chi nhánh tăng lên.
Xuất phát từ những vấn đề trên, nhóm quyết định lựa chọn đề tài “Xây dựng hệ thống quản lý kho hàng nhiều chi nhánh kết hợp phân tích, dự báo nhu cầu và tối ưu điều chuyển hàng hóa giữa các kho”. Đề tài không chỉ tập trung xây dựng các chức năng quản lý nhập, xuất và tồn kho mà còn chú trọng đến việc kết nối, đồng bộ dữ liệu giữa các chi nhánh thông qua kiến trúc hệ thống phân tán. Bên cạnh đó, việc tích hợp phân tích dữ liệu và dự báo nhu cầu giúp nhận diện tình trạng dư thừa, thiếu hụt hàng hóa, từ đó đưa ra các đề xuất điều chuyển phù hợp.
Thông qua đề tài, nhóm mong muốn xây dựng một hệ thống có tính ứng dụng thực tế, góp phần nâng cao hiệu quả quản lý kho hàng, giảm thiểu sai lệch dữ liệu và hỗ trợ doanh nghiệp sử dụng nguồn hàng giữa các chi nhánh một cách hợp lý hơn. Đồng thời, đây cũng là cơ hội để nhóm vận dụng kiến thức của môn Phát triển hệ thống phân tán vào việc xây dựng và triển khai một hệ thống có nhiều nút cơ sở dữ liệu cùng phối hợp xử lý nghiệp vụ.
1.3. Mục tiêu của đề tài
Mục tiêu của đề tài là xây dựng hệ thống quản lý kho hàng nhiều chi nhánh, ứng dụng kiến trúc hệ thống phân tán để giải quyết bài toán quản lý hàng hóa tại nhiều địa điểm khác nhau. Hệ thống tập trung vào việc tổ chức lưu trữ dữ liệu tại từng chi nhánh, xây dựng cơ chế trao đổi và đồng bộ dữ liệu với cơ sở dữ liệu trung tâm, đồng thời đảm bảo các nghiệp vụ quản lý và điều chuyển hàng hóa được thực hiện thống nhất.
Cụ thể, đề tài hướng đến các mục tiêu sau:
Thứ nhất, xây dựng hệ thống quản lý kho tại ba chi nhánh.
Triển khai hệ thống quản lý kho cho ba chi nhánh tại Hà Nội, Đà Nẵng và Thành phố Hồ Chí Minh. Mỗi chi nhánh có thể quản lý thông tin hàng hóa, nhà cung cấp, phiếu nhập, phiếu xuất và số lượng tồn kho. Nhân viên kho thực hiện các nghiệp vụ phát sinh tại chi nhánh của mình, giúp dữ liệu được quản lý tập trung theo từng địa điểm và thuận tiện cho quá trình vận hành.
Thứ hai, triển khai cơ sở dữ liệu riêng cho từng chi nhánh và cơ sở dữ liệu trung tâm.
Xây dựng ba cơ sở dữ liệu PostgreSQL tương ứng với ba chi nhánh để lưu trữ dữ liệu nghiệp vụ tại từng kho. Bên cạnh đó, triển khai một cơ sở dữ liệu trung tâm để lưu trữ các thông tin tổng hợp, tiếp nhận dữ liệu từ các chi nhánh và quản lý những nghiệp vụ có phạm vi toàn hệ thống. Việc phân chia cơ sở dữ liệu giúp mỗi chi nhánh có khả năng quản lý dữ liệu độc lập, đồng thời vẫn đảm bảo sự kết nối và phối hợp với hệ thống trung tâm.
Thứ ba, xây dựng cơ chế trao đổi và đồng bộ dữ liệu giữa các chi nhánh.
Thiết kế và triển khai cơ chế truyền dữ liệu giữa các cơ sở dữ liệu chi nhánh và cơ sở dữ liệu trung tâm. Khi phát sinh các nghiệp vụ như nhập kho, xuất kho hoặc thay đổi số lượng tồn kho, thông tin liên quan được cập nhật và đồng bộ theo quy trình đã xây dựng. Cơ chế này nhằm hạn chế tình trạng dữ liệu giữa các chi nhánh không thống nhất, đồng thời giúp hệ thống trung tâm nắm bắt được tình hình hoạt động của các kho.
Thứ tư, xây dựng các chức năng quản lý nghiệp vụ kho.
Phát triển các chức năng phục vụ hoạt động quản lý kho tại từng chi nhánh, bao gồm quản lý danh mục sản phẩm, quản lý nhà cung cấp, lập và xử lý phiếu nhập, phiếu xuất, theo dõi số lượng tồn kho và tra cứu lịch sử giao dịch. Đối với nghiệp vụ xuất kho, hệ thống cần kiểm tra số lượng tồn trước khi thực hiện để hạn chế tình trạng xuất vượt quá số lượng hàng hóa hiện có. Các chức năng được tổ chức phù hợp với vai trò của nhân viên kho, quản lý kho và quản trị viên.
Thứ năm, xây dựng chức năng điều chuyển hàng hóa giữa các kho.
Xây dựng quy trình điều chuyển hàng hóa từ kho này sang kho khác khi phát sinh nhu cầu bổ sung hàng hóa. Quy trình bao gồm tạo yêu cầu điều chuyển, kiểm tra số lượng hàng hóa tại kho nguồn, phê duyệt yêu cầu, thực hiện xuất hàng, vận chuyển và xác nhận nhận hàng tại kho đích. Thông tin điều chuyển được quản lý thông qua cơ sở dữ liệu trung tâm, giúp các chi nhánh theo dõi trạng thái giao dịch và kiểm soát quá trình luân chuyển hàng hóa.
Thứ sáu, áp dụng cơ chế Saga để quản lý giao dịch phân tán.
Do quá trình điều chuyển hàng hóa liên quan đến nhiều cơ sở dữ liệu độc lập, việc thực hiện giao dịch không thể phụ thuộc hoàn toàn vào một giao dịch duy nhất. Vì vậy, đề tài áp dụng cơ chế Saga để chia quy trình điều chuyển thành các bước xử lý nhỏ, tương ứng với từng giai đoạn nghiệp vụ. Hệ thống theo dõi trạng thái của từng giao dịch, ghi nhận kết quả xử lý và hỗ trợ thực hiện các hành động bù trừ khi một bước trong quy trình gặp lỗi. Qua đó, hạn chế tình trạng dữ liệu không nhất quán khi xảy ra sự cố trong quá trình điều chuyển.
Thứ bảy, đảm bảo khả năng theo dõi và kiểm soát hoạt động của toàn hệ thống.
Xây dựng các chức năng quản lý tập trung giúp quản trị viên theo dõi tình trạng hoạt động của các chi nhánh, kiểm tra thông tin hàng hóa, số lượng tồn kho và trạng thái đồng bộ dữ liệu. Đồng thời, hệ thống cần ghi nhận lịch sử xử lý các giao dịch điều chuyển và những sự cố phát sinh để hỗ trợ kiểm tra, đối chiếu và xử lý khi cần thiết.
Thông qua các mục tiêu trên, đề tài hướng đến xây dựng một hệ thống quản lý kho hàng nhiều chi nhánh có khả năng lưu trữ dữ liệu phân tán, trao đổi thông tin giữa các nút, phối hợp xử lý nghiệp vụ và kiểm soát giao dịch trong môi trường phân tán. Qua đó, đề tài vận dụng các kiến thức về cơ sở dữ liệu phân tán, đồng bộ dữ liệu và quản lý giao dịch phân tán vào một bài toán thực tế.
1.4. Đối tượng và phạm vi thực hiện
1.4.1. Đối tượng thực hiện
Đề tài tập trung nghiên cứu, phân tích và xây dựng hệ thống quản lý kho hàng nhiều chi nhánh dựa trên mô hình hệ thống phân tán. Các đối tượng chính bao gồm:
- Hệ thống quản lý kho: Bao gồm các chức năng quản lý danh mục sản phẩm, nhà cung cấp, nhập kho, xuất kho, theo dõi tồn kho và điều chuyển hàng hóa giữa các chi nhánh.
- Cơ sở dữ liệu phân tán tại các chi nhánh: Bao gồm các cơ sở dữ liệu được triển khai độc lập tại từng chi nhánh, có nhiệm vụ lưu trữ và quản lý dữ liệu nghiệp vụ phát sinh tại kho tương ứng.
- Cơ sở dữ liệu trung tâm: Có nhiệm vụ tiếp nhận, lưu trữ và tổng hợp thông tin từ các chi nhánh, đồng thời quản lý những dữ liệu và nghiệp vụ có phạm vi toàn hệ thống.
- Người dùng hệ thống: Bao gồm nhân viên kho, quản lý kho và quản trị viên. Người dùng được phân quyền thực hiện các chức năng tương ứng với vai trò và nhiệm vụ được giao.
- Dữ liệu quản lý kho: Bao gồm thông tin sản phẩm, nhà cung cấp, phiếu nhập, phiếu xuất, số lượng tồn kho, lịch sử giao dịch và thông tin điều chuyển hàng hóa.
- Cơ chế xử lý giao dịch phân tán: Tập trung vào quá trình trao đổi dữ liệu giữa các cơ sở dữ liệu độc lập, kiểm soát trạng thái giao dịch và xử lý các tình huống phát sinh trong quá trình điều chuyển hàng hóa thông qua cơ chế Saga.
1.4.2. Phạm vi thực hiện
Đề tài được triển khai trong phạm vi hệ thống quản lý kho gồm ba chi nhánh tại Hà Nội, Đà Nẵng và Thành phố Hồ Chí Minh, kết nối với một máy chủ cơ sở dữ liệu trung tâm. Các chi nhánh có vai trò và chức năng quản lý tương đương nhau, cùng thực hiện các nghiệp vụ quản lý kho và tham gia trao đổi, điều chuyển hàng hóa với nhau.
Phạm vi thực hiện cụ thể bao gồm:
- Ba kho chi nhánh: Được triển khai tại Hà Nội, Đà Nẵng và Thành phố Hồ Chí Minh. Mỗi chi nhánh có cơ sở dữ liệu riêng, thực hiện các chức năng quản lý sản phẩm, nhà cung cấp, nhập kho, xuất kho và theo dõi tồn kho. Các chi nhánh có quyền và trách nhiệm nghiệp vụ tương đương, không phân chia chi nhánh chính và chi nhánh phụ. Mỗi kho đều có thể gửi và tiếp nhận yêu cầu điều chuyển hàng hóa từ các kho còn lại.
- Máy chủ cơ sở dữ liệu trung tâm: Kết nối với cả ba chi nhánh, tiếp nhận và lưu trữ dữ liệu được trao đổi từ các kho. Đồng thời, quản lý thông tin điều chuyển hàng hóa, theo dõi trạng thái giao dịch và hỗ trợ quản lý hoạt động chung của toàn hệ thống.
- Chức năng quản lý kho: Bao gồm quản lý sản phẩm, nhà cung cấp, phiếu nhập, phiếu xuất, kiểm tra và cập nhật số lượng tồn kho tại từng chi nhánh.
- Chức năng trao đổi và đồng bộ dữ liệu: Xây dựng cơ chế truyền nhận và cập nhật dữ liệu giữa ba cơ sở dữ liệu chi nhánh với cơ sở dữ liệu trung tâm, đảm bảo thông tin được trao đổi phục vụ quá trình phối hợp hoạt động.
- Chức năng điều chuyển hàng hóa: Cho phép các chi nhánh gửi yêu cầu điều chuyển và tiếp nhận hàng hóa từ các chi nhánh khác. Quy trình bao gồm tạo yêu cầu, phê duyệt, xuất hàng tại kho nguồn, vận chuyển, xác nhận nhận hàng tại kho đích và cập nhật trạng thái giao dịch.
- Chức năng quản lý giao dịch phân tán: Áp dụng cơ chế Saga để theo dõi tiến trình xử lý giao dịch điều chuyển giữa các chi nhánh, ghi nhận trạng thái từng bước và hỗ trợ xử lý bù trừ khi xảy ra lỗi.
- Chức năng phân tích và dự báo: Sử dụng dữ liệu nhập, xuất và tồn kho để phân tích tình hình hàng hóa, dự báo nhu cầu và đề xuất phương án điều chuyển phù hợp giữa các chi nhánh.
Giới hạn của đề tài: Hệ thống được xây dựng và kiểm thử với quy mô ba chi nhánh, sử dụng dữ liệu và môi trường triển khai phục vụ mục đích học tập, nghiên cứu. Đề tài tập trung vào tổ chức cơ sở dữ liệu phân tán, trao đổi và đồng bộ dữ liệu, phối hợp nghiệp vụ giữa các chi nhánh và quản lý giao dịch phân tán; chưa hướng đến triển khai trên quy mô doanh nghiệp thực tế với số lượng chi nhánh lớn.
1.5. Phương pháp thực hiện
Để xây dựng hệ thống quản lý kho hàng nhiều chi nhánh, đề tài được thực hiện theo phương pháp phân tích, thiết kế, xây dựng và kiểm thử hệ thống. Quá trình thực hiện được chia thành các giai đoạn chính như sau:
Thứ nhất, khảo sát và phân tích nghiệp vụ.
Tìm hiểu quy trình quản lý kho và các nghiệp vụ cơ bản như quản lý sản phẩm, nhập kho, xuất kho, kiểm tra tồn kho và điều chuyển hàng hóa. Xác định vai trò của từng nhóm người dùng, cách thức hoạt động của ba chi nhánh và nhu cầu trao đổi dữ liệu giữa các kho. Từ đó xác định các yêu cầu chức năng và yêu cầu phi chức năng của hệ thống.
Thứ hai, thiết kế kiến trúc hệ thống.
Xây dựng kiến trúc hệ thống theo mô hình phân tán gồm ba kho chi nhánh và một cơ sở dữ liệu trung tâm. Mỗi chi nhánh có cơ sở dữ liệu riêng để quản lý dữ liệu nghiệp vụ, trong khi cơ sở dữ liệu trung tâm đảm nhiệm việc tiếp nhận thông tin, quản lý các hoạt động chung và theo dõi quá trình điều chuyển hàng hóa. Thiết kế sơ đồ kiến trúc nhằm thể hiện mối quan hệ và luồng trao đổi dữ liệu giữa các thành phần.
Thứ ba, thiết kế cơ sở dữ liệu.
Phân tích các thực thể và mối quan hệ giữa chúng để xây dựng mô hình cơ sở dữ liệu phù hợp. Triển khai cơ sở dữ liệu riêng cho từng chi nhánh và cơ sở dữ liệu trung tâm bằng PostgreSQL. Các cơ sở dữ liệu được thiết kế độc lập, đảm bảo dữ liệu nghiệp vụ được lưu trữ tại đúng chi nhánh, đồng thời có các thông tin cần thiết để trao đổi và đối chiếu với hệ thống trung tâm.
Thứ tư, xây dựng Backend và Frontend.
Phát triển Backend bằng Node.js và Express để xử lý nghiệp vụ, cung cấp API và kết nối với các cơ sở dữ liệu. Xây dựng Frontend bằng React để cung cấp giao diện cho người dùng thực hiện các chức năng quản lý kho. Tổ chức các chức năng theo vai trò người dùng, hỗ trợ thao tác và theo dõi hoạt động của hệ thống tại các chi nhánh.
Thứ năm, triển khai cơ sở dữ liệu và môi trường hệ thống bằng Docker.
Sử dụng Docker và Docker Compose để đóng gói, khởi tạo và quản lý các môi trường cơ sở dữ liệu. Triển khai các container PostgreSQL tương ứng với ba chi nhánh và cơ sở dữ liệu trung tâm. Phương pháp này giúp các thành phần được triển khai độc lập, thuận tiện trong quá trình cấu hình, vận hành và kiểm thử hệ thống.
Thứ sáu, xây dựng cơ chế đồng bộ dữ liệu và xử lý giao dịch phân tán.
Xây dựng cơ chế trao đổi dữ liệu giữa các cơ sở dữ liệu chi nhánh và cơ sở dữ liệu trung tâm. Đồng thời, triển khai quy trình điều chuyển hàng hóa giữa các kho, trong đó mỗi bước xử lý được theo dõi thông qua trạng thái giao dịch. Áp dụng cơ chế Saga để quản lý các bước trong giao dịch điều chuyển và thực hiện hành động bù trừ khi xảy ra lỗi, nhằm hạn chế tình trạng dữ liệu không nhất quán giữa các chi nhánh.
Thứ bảy, xây dựng quy trình xử lý dữ liệu và mô hình dự báo.
Thu thập dữ liệu liên quan đến hoạt động nhập, xuất và tồn kho để phục vụ phân tích. Thực hiện các bước xử lý, làm sạch và chuẩn hóa dữ liệu trước khi đưa vào mô hình dự báo nhu cầu hàng hóa. Dựa trên kết quả dự báo và số lượng tồn kho hiện tại, hệ thống xác định các kho có nguy cơ thiếu hụt hoặc dư thừa hàng hóa, từ đó đưa ra đề xuất điều chuyển phù hợp.
Thứ tám, kiểm thử và đánh giá hệ thống.
Tiến hành kiểm thử các chức năng quản lý kho, khả năng kết nối giữa các cơ sở dữ liệu, quá trình trao đổi và đồng bộ dữ liệu, cũng như quy trình điều chuyển hàng hóa giữa các chi nhánh. Đặc biệt, kiểm tra các tình huống phát sinh lỗi trong giao dịch phân tán để đánh giá khả năng xử lý của cơ chế Saga. Cuối cùng, tổng hợp kết quả kiểm thử, đánh giá những chức năng đã hoàn thành và xác định các hạn chế cần khắc phục.
Thông qua các phương pháp trên, đề tài được triển khai theo từng giai đoạn từ khảo sát nghiệp vụ đến xây dựng và kiểm thử, đảm bảo hệ thống đáp ứng các yêu cầu quản lý kho nhiều chi nhánh và thể hiện được những đặc điểm cơ bản của một hệ thống phân tán.
1.6. Công nghệ sử dụng
Để xây dựng hệ thống quản lý kho hàng nhiều chi nhánh, đề tài sử dụng các công nghệ và công cụ phục vụ việc phát triển giao diện, xử lý nghiệp vụ, lưu trữ dữ liệu, trao đổi dữ liệu giữa các chi nhánh và triển khai hệ thống phân tán. Các công nghệ được sử dụng bao gồm:
1.6.1 PostgreSQL – Hệ quản trị cơ sở dữ liệu
PostgreSQL được sử dụng để xây dựng và quản lý cơ sở dữ liệu cho hệ thống. Đề tài triển khai ba cơ sở dữ liệu riêng biệt tương ứng với ba kho chi nhánh và một cơ sở dữ liệu trung tâm. Mỗi cơ sở dữ liệu đảm nhiệm việc lưu trữ dữ liệu nghiệp vụ tại từng chi nhánh. Cơ sở dữ liệu trung tâm tiếp nhận thông tin từ các chi nhánh, phục vụ quản lý tập trung và xử lý các nghiệp vụ có phạm vi toàn hệ thống.
1.6.2. Docker và Docker Compose – Công cụ triển khai hệ thống
Docker được sử dụng để đóng gói các thành phần của hệ thống thành những container độc lập. Docker Compose hỗ trợ cấu hình và khởi chạy nhiều container cùng lúc, bao gồm các cơ sở dữ liệu PostgreSQL, Kafka và những thành phần liên quan. Việc sử dụng các công cụ này giúp đơn giản hóa quá trình triển khai, quản lý môi trường và kiểm thử hệ thống phân tán.
1.6.3. Apache Kafka – Nền tảng truyền tải và trao đổi dữ liệu
Apache Kafka được sử dụng làm nền tảng trung gian hỗ trợ trao đổi dữ liệu giữa các thành phần trong hệ thống. Kafka hoạt động theo mô hình Producer và Consumer, trong đó Producer gửi thông điệp vào các Topic, còn Consumer tiếp nhận và xử lý những thông điệp này.
Trong đề tài, Kafka hỗ trợ truyền tải các thông tin nghiệp vụ phát sinh từ các chi nhánh đến các thành phần tiếp nhận và xử lý dữ liệu. Việc sử dụng Kafka giúp các thành phần không cần kết nối trực tiếp với nhau trong quá trình gửi nhận thông điệp, hỗ trợ xử lý dữ liệu bất đồng bộ và giảm sự phụ thuộc giữa các thành phần của hệ thống.
1.6.4. Node.js và Express – Công nghệ phát triển Backend
Node.js là môi trường thực thi JavaScript phía máy chủ, được sử dụng để xây dựng phần xử lý nghiệp vụ của hệ thống. Express là framework hỗ trợ xây dựng API, xử lý các yêu cầu từ giao diện người dùng và thực hiện các thao tác với cơ sở dữ liệu. Backend đảm nhiệm các chức năng như quản lý sản phẩm, nhập kho, xuất kho, điều chuyển hàng hóa, phân quyền và xử lý các yêu cầu trao đổi dữ liệu giữa các thành phần.
1.6.5. React – Công nghệ phát triển Frontend
React được sử dụng để xây dựng giao diện người dùng cho hệ thống quản lý kho. Công nghệ này hỗ trợ tổ chức giao diện thành các thành phần độc lập, thuận tiện cho việc phát triển và bảo trì. Giao diện cung cấp các chức năng quản lý sản phẩm, theo dõi tồn kho, thực hiện nghiệp vụ nhập xuất và quản lý quá trình điều chuyển hàng hóa giữa các chi nhánh.
1.6.6. Python – Ngôn ngữ xử lý và phân tích dữ liệu
Python được sử dụng trong quá trình xử lý dữ liệu và xây dựng mô hình dự báo nhu cầu hàng hóa. Dữ liệu lịch sử về nhập, xuất và tồn kho được thu thập, làm sạch và chuẩn hóa trước khi đưa vào phân tích. Kết quả dự báo được sử dụng để hỗ trợ xác định tình trạng thiếu hụt, dư thừa hàng hóa và đề xuất phương án điều chuyển phù hợp giữa các kho.
1.6.7. Các thư viện hỗ trợ xử lý dữ liệu và học máy
Đề tài sử dụng một số thư viện Python phục vụ quá trình xử lý dữ liệu, phân tích và xây dựng mô hình dự báo:
	Pandas: Hỗ trợ đọc, xử lý, làm sạch và biến đổi dữ liệu dạng bảng.
	NumPy: Hỗ trợ tính toán số học và xử lý dữ liệu dạng mảng.
	Scikit-learn: Cung cấp các thuật toán học máy và công cụ đánh giá mô hình dự báo.
	Matplotlib: Hỗ trợ trực quan hóa dữ liệu thông qua biểu đồ.
	Seaborn: Hỗ trợ xây dựng các biểu đồ thống kê phục vụ quá trình phân tích dữ liệu.
Nhìn chung, các công nghệ trên được kết hợp nhằm xây dựng hệ thống quản lý kho có khả năng vận hành trên nhiều chi nhánh, sử dụng cơ sở dữ liệu độc lập, hỗ trợ trao đổi dữ liệu thông qua Kafka và phối hợp xử lý nghiệp vụ trong môi trường phân tán. Đồng thời, Python và các thư viện học máy được sử dụng để phân tích dữ liệu, dự báo nhu cầu và hỗ trợ đề xuất điều chuyển hàng hóa giữa các kho.
 
CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG
2.1. Khảo sát hiện trạng và mô tả bài toán
2.1.1. Hiện trạng quản lý kho tại các chi nhánh
Trong mô hình hoạt động của doanh nghiệp có nhiều chi nhánh, việc quản lý hàng hóa cần được thực hiện tại từng kho riêng biệt nhưng vẫn phải đảm bảo khả năng phối hợp và trao đổi thông tin giữa các chi nhánh. Trong phạm vi đề tài, hệ thống quản lý kho được xây dựng với ba chi nhánh tại Hà Nội, Đà Nẵng và Thành phố Hồ Chí Minh.
Mỗi chi nhánh có vai trò và chức năng quản lý tương đương nhau, chịu trách nhiệm quản lý hàng hóa và thực hiện các nghiệp vụ phát sinh tại kho của mình. Các hoạt động chính bao gồm quản lý danh mục sản phẩm, quản lý nhà cung cấp, lập phiếu nhập, lập phiếu xuất và theo dõi số lượng tồn kho.
Do các chi nhánh hoạt động tại những địa điểm khác nhau, dữ liệu nghiệp vụ được lưu trữ trong các cơ sở dữ liệu riêng biệt. Bên cạnh đó, hệ thống có một cơ sở dữ liệu trung tâm để tiếp nhận thông tin từ các chi nhánh, phục vụ việc quản lý chung và theo dõi hoạt động điều chuyển hàng hóa.
 
Hình 2.1. Mô hình quản lý kho hàng ba chi nhánh và cơ sở dữ liệu trung tâm
2.1.2. Quy trình nhập, xuất và quản lý tồn kho
Hoạt động quản lý kho tại mỗi chi nhánh chủ yếu bao gồm ba nghiệp vụ: nhập kho, xuất kho và quản lý tồn kho.
a. Quy trình nhập kho
Khi có hàng hóa được chuyển đến kho từ nhà cung cấp hoặc các nguồn cung ứng khác, nhân viên kho tiến hành kiểm tra thông tin sản phẩm, số lượng và chứng từ liên quan. Sau khi xác nhận thông tin hợp lệ, nhân viên lập phiếu nhập và ghi nhận dữ liệu vào hệ thống.
Hệ thống thực hiện cập nhật số lượng tồn kho tương ứng với số lượng hàng hóa được nhập. Thông tin phiếu nhập được lưu trữ tại cơ sở dữ liệu của chi nhánh phát sinh nghiệp vụ.
Quy trình nhập kho được thực hiện theo các bước:
	Tiếp nhận hàng hóa và kiểm tra thông tin.
	Lập phiếu nhập kho.
	Xác nhận thông tin phiếu nhập.
	Cập nhật số lượng tồn kho.
	Lưu thông tin giao dịch vào cơ sở dữ liệu.
 
Hình 2.2. Lưu đồ nhập hàng 
b. Quy trình xuất kho
Khi phát sinh nhu cầu xuất hàng, nhân viên kho tạo phiếu xuất và cung cấp thông tin về sản phẩm, số lượng cần xuất và mục đích xuất kho. Đối với phiếu xuất cần phê duyệt, quản lý kho tiến hành kiểm tra và xác nhận trước khi thực hiện.
Trước khi xuất hàng, hệ thống kiểm tra số lượng tồn kho hiện tại để đảm bảo lượng hàng xuất không vượt quá số lượng có thể xuất. Sau khi phiếu xuất được xác nhận và xử lý thành công, số lượng tồn kho được cập nhật tương ứng.
Quy trình xuất kho được thực hiện theo các bước:
	Nhân viên tạo phiếu xuất kho.
	Quản lý kiểm tra và phê duyệt phiếu xuất nếu cần.
	Hệ thống kiểm tra số lượng tồn kho.
	Thực hiện xuất hàng và cập nhật số lượng tồn.
	Lưu thông tin phiếu xuất vào cơ sở dữ liệu.
 
Hình 2.3. Lưu đồ xuất kho
c. Quy trình quản lý tồn kho
Số lượng tồn kho tại mỗi chi nhánh được xác định dựa trên các nghiệp vụ nhập và xuất hàng hóa. Hệ thống cần thường xuyên cập nhật số lượng tồn sau mỗi giao dịch để đảm bảo thông tin phản ánh đúng tình trạng hàng hóa tại kho.
Nhân viên và quản lý kho có thể tra cứu số lượng tồn theo từng sản phẩm, theo dõi lịch sử biến động hàng hóa và kiểm tra tình trạng tồn kho để phục vụ hoạt động quản lý.
2.1.3. Quy trình trao đổi và điều chuyển hàng hóa giữa các kho
Trong quá trình hoạt động, nhu cầu hàng hóa tại mỗi chi nhánh có thể khác nhau. Một kho có thể đang dư thừa một số sản phẩm trong khi kho khác lại thiếu hàng để đáp ứng nhu cầu sử dụng hoặc kinh doanh. Vì vậy, việc điều chuyển hàng hóa giữa các chi nhánh là cần thiết nhằm tận dụng nguồn hàng hiện có và hạn chế việc nhập thêm hàng khi các kho khác vẫn còn tồn kho.
Trong hệ thống, cả ba chi nhánh đều có thể đóng vai trò kho nguồn hoặc kho đích tùy theo nhu cầu điều chuyển. Quy trình điều chuyển được quản lý thông qua cơ sở dữ liệu trung tâm và bao gồm các bước chính:
	Tạo yêu cầu điều chuyển: Chi nhánh có nhu cầu bổ sung hàng hóa tạo yêu cầu điều chuyển từ một chi nhánh khác.
	Kiểm tra và phê duyệt: Quản lý có thẩm quyền kiểm tra thông tin yêu cầu, số lượng hàng hóa và khả năng đáp ứng của kho nguồn trước khi phê duyệt.
	Xuất hàng tại kho nguồn: Sau khi yêu cầu được phê duyệt, kho nguồn thực hiện xuất hàng và cập nhật số lượng tồn kho.
	Vận chuyển hàng hóa: Hàng hóa được chuyển từ kho nguồn đến kho đích. Trạng thái giao dịch được cập nhật để các bên theo dõi.
	Xác nhận nhận hàng: Kho đích kiểm tra số lượng hàng thực tế nhận được và xác nhận kết quả.
	Hoàn tất giao dịch: Hệ thống cập nhật trạng thái điều chuyển và ghi nhận thông tin liên quan tại các cơ sở dữ liệu.
Do quy trình này liên quan đến nhiều chi nhánh và nhiều cơ sở dữ liệu độc lập, hệ thống cần có cơ chế theo dõi trạng thái giao dịch và xử lý các trường hợp phát sinh lỗi trong quá trình điều chuyển.
 
Hình 2.4. Lưu đồ điều chuyển hàng hóa qua các chi nhánh trong hệ thống
2.1.4. Những vấn đề cần giải quyết trong quản lý dữ liệu nhiều chi nhánh
Việc quản lý kho trên nhiều chi nhánh đặt ra một số vấn đề liên quan đến tổ chức lưu trữ, trao đổi và xử lý dữ liệu. Những vấn đề chính cần giải quyết trong đề tài bao gồm:
Thứ nhất, quản lý dữ liệu tại nhiều địa điểm khác nhau.
Mỗi chi nhánh có lượng dữ liệu nghiệp vụ phát sinh riêng. Nếu toàn bộ dữ liệu được quản lý tập trung tại một cơ sở dữ liệu duy nhất, các chi nhánh sẽ phụ thuộc nhiều vào máy chủ trung tâm khi thực hiện các thao tác nghiệp vụ. Vì vậy, cần tổ chức cơ sở dữ liệu riêng cho từng chi nhánh để các kho có thể chủ động quản lý dữ liệu của mình.
Thứ hai, trao đổi và đồng bộ dữ liệu giữa các cơ sở dữ liệu.
Dữ liệu được lưu trữ tại nhiều cơ sở dữ liệu độc lập nên cần có cơ chế truyền nhận và cập nhật thông tin giữa các chi nhánh với hệ thống trung tâm. Nếu quá trình đồng bộ gặp lỗi hoặc dữ liệu không được cập nhật đầy đủ, thông tin quản lý giữa các thành phần có thể bị sai lệch.
Thứ ba, đảm bảo tính nhất quán dữ liệu trong quá trình điều chuyển.
Một giao dịch điều chuyển có thể tác động đến số lượng tồn kho tại cả kho nguồn và kho đích. Nếu một bước xử lý thành công nhưng bước tiếp theo thất bại, dữ liệu giữa các chi nhánh có thể không phản ánh đúng tình trạng hàng hóa thực tế. Do đó, cần có cơ chế kiểm soát trạng thái giao dịch và xử lý bù trừ khi xảy ra sự cố.
Thứ tư, xử lý sự cố trong môi trường phân tán.
Trong quá trình hoạt động, kết nối mạng giữa các chi nhánh và máy chủ trung tâm có thể bị gián đoạn, dịch vụ có thể gặp lỗi hoặc thông điệp trao đổi dữ liệu không được xử lý như dự kiến. Hệ thống cần có khả năng ghi nhận trạng thái xử lý, phát hiện các giao dịch chưa hoàn tất và hỗ trợ xử lý lại khi điều kiện cho phép.
Thứ năm, quản lý và giám sát hoạt động toàn hệ thống.
Mặc dù các chi nhánh có cơ sở dữ liệu riêng và hoạt động độc lập, quản trị viên vẫn cần theo dõi tình hình hoạt động chung, bao gồm thông tin hàng hóa, số lượng tồn kho, trạng thái đồng bộ và các giao dịch điều chuyển. Vì vậy, cần xây dựng cơ chế quản lý tập trung để hỗ trợ kiểm tra và giám sát hoạt động của toàn hệ thống.
2.1.5. Bài toán đặt ra
Từ những vấn đề trên, bài toán đặt ra là xây dựng một hệ thống quản lý kho hàng nhiều chi nhánh theo mô hình phân tán, trong đó ba chi nhánh có cơ sở dữ liệu riêng và được kết nối với một cơ sở dữ liệu trung tâm.
Hệ thống cần giải quyết các yêu cầu chính sau:
	Cho phép mỗi chi nhánh chủ động thực hiện các nghiệp vụ quản lý kho trên cơ sở dữ liệu riêng.
	Xây dựng cơ chế trao đổi dữ liệu giữa các chi nhánh và cơ sở dữ liệu trung tâm thông qua Kafka.
	Đảm bảo dữ liệu được cập nhật và kiểm soát trong quá trình trao đổi giữa các thành phần.
	Cho phép các chi nhánh thực hiện điều chuyển hàng hóa với nhau thông qua một quy trình thống nhất.
	Áp dụng cơ chế Saga để theo dõi và xử lý giao dịch điều chuyển khi có lỗi phát sinh.
	Hỗ trợ quản trị viên theo dõi hoạt động, trạng thái giao dịch và tình hình dữ liệu của toàn hệ thống.
Như vậy, trọng tâm của đề tài không chỉ là xây dựng một phần mềm quản lý kho thông thường mà còn là giải quyết bài toán lưu trữ dữ liệu tại nhiều nút, trao đổi dữ liệu giữa các nút và phối hợp xử lý giao dịch trong môi trường phân tán.
2.2. Phân tích yêu cầu hệ thống
Hệ thống quản lý kho hàng nhiều chi nhánh được xây dựng nhằm hỗ trợ các hoạt động quản lý hàng hóa tại từng chi nhánh, đồng thời đảm bảo khả năng trao đổi và đồng bộ dữ liệu giữa các cơ sở dữ liệu độc lập. Hệ thống cần đáp ứng các yêu cầu về chức năng nghiệp vụ, xử lý giao dịch phân tán, bảo mật và tính toàn vẹn dữ liệu.
 
Hình 2.5. Sơ đồ tổng quan các yêu cầu của hệ thống
2.2.1. Yêu cầu chức năng
Hệ thống cần đáp ứng các chức năng chính sau:
	Quản lý người dùng và phân quyền
	Cho phép đăng nhập và đăng xuất hệ thống.
	Quản lý thông tin tài khoản người dùng.
	Phân quyền theo vai trò như nhân viên kho, quản lý kho và quản trị viên.
	Giới hạn quyền truy cập và thao tác theo từng vai trò.
	Quản lý sản phẩm và danh mục
	Thêm, sửa, xóa và tìm kiếm thông tin sản phẩm.
	Quản lý mã sản phẩm, tên sản phẩm, đơn vị tính và danh mục.
	Theo dõi trạng thái hoạt động của sản phẩm.
	Đảm bảo thông tin sản phẩm được sử dụng thống nhất giữa các chi nhánh.
	Quản lý kho và chi nhánh
	Quản lý thông tin các kho tại Hà Nội, Đà Nẵng và TP. Hồ Chí Minh.
	Theo dõi thông tin và trạng thái hoạt động của từng kho.
	Mỗi chi nhánh quản lý dữ liệu trên cơ sở dữ liệu riêng.
	Cho phép các chi nhánh trao đổi thông tin với cơ sở dữ liệu trung tâm.
	Quản lý nhà cung cấp
	Thêm, sửa, xóa và tìm kiếm thông tin nhà cung cấp.
	Quản lý tên, địa chỉ, số điện thoại và thông tin liên hệ.
	Liên kết nhà cung cấp với các chứng từ nhập kho.
	Quản lý nhập kho
	Tạo và quản lý phiếu nhập kho.
	Ghi nhận thông tin sản phẩm, số lượng và nhà cung cấp.
	Cập nhật số lượng tồn kho sau khi nhập hàng thành công.
	Lưu lịch sử giao dịch nhập kho.
	Quản lý xuất kho và phê duyệt
	Tạo phiếu xuất kho theo nhu cầu sử dụng hoặc xuất hàng.
	Kiểm tra số lượng tồn kho trước khi thực hiện xuất.
	Cho phép quản lý xem xét, phê duyệt hoặc từ chối phiếu xuất theo quy trình.
	Cập nhật tồn kho sau khi xuất hàng thành công.
	Lưu lại thông tin và lịch sử xuất kho.
	Quản lý tồn kho
	Theo dõi số lượng tồn kho của từng sản phẩm tại từng chi nhánh.
	Cập nhật tồn kho khi phát sinh giao dịch nhập, xuất hoặc điều chuyển.
	Hỗ trợ tra cứu tồn kho theo sản phẩm và kho.
	Cung cấp thông tin tồn kho để phục vụ hoạt động quản lý và điều chuyển hàng hóa.
	Quản lý điều chuyển hàng hóa
	Cho phép một chi nhánh tạo yêu cầu điều chuyển hàng hóa đến chi nhánh khác.
	Kiểm tra số lượng hàng hóa có thể điều chuyển.
	Theo dõi quá trình xác nhận, xuất hàng, vận chuyển và nhận hàng.
	Cập nhật số lượng tồn kho tại kho gửi và kho nhận.
	Ghi nhận trạng thái và lịch sử điều chuyển.
	Đồng bộ dữ liệu giữa các chi nhánh
	Trao đổi dữ liệu giữa các cơ sở dữ liệu chi nhánh và cơ sở dữ liệu trung tâm.
	Sử dụng Kafka để truyền tải các sự kiện dữ liệu giữa các thành phần hệ thống.
	Sử dụng Outbox Pattern để hỗ trợ ghi nhận và gửi sự kiện một cách đáng tin cậy.
	Hỗ trợ cập nhật thông tin và theo dõi trạng thái đồng bộ dữ liệu.
	Phân tích và dự báo nhu cầu
	Tổng hợp dữ liệu nhập, xuất và tồn kho.
	Phân tích tình hình tiêu thụ sản phẩm tại các chi nhánh.
	Dự báo nhu cầu hàng hóa trong thời gian tiếp theo.
	Hỗ trợ phát hiện tình trạng thiếu hụt hoặc dư thừa hàng hóa.
	Đưa ra thông tin tham khảo để hỗ trợ quyết định điều chuyển giữa các kho.
2.2.2. Yêu cầu phi chức năng
2.2.2. Yêu cầu phi chức năng
Bên cạnh việc đáp ứng các chức năng quản lý kho hàng, hệ thống cần đảm bảo các yêu cầu phi chức năng nhằm duy trì tính ổn định, độ tin cậy và khả năng hoạt động trong môi trường phân tán. Do hệ thống được triển khai tại ba chi nhánh với các cơ sở dữ liệu độc lập, việc trao đổi dữ liệu, kiểm soát giao dịch và xử lý sự cố cần được quan tâm để đảm bảo hoạt động thống nhất giữa các thành phần.
1. Đảm bảo khả năng đồng bộ dữ liệu
Hệ thống cần đảm bảo dữ liệu được trao đổi giữa ba cơ sở dữ liệu chi nhánh (Hà Nội, Đà Nẵng, TP. Hồ Chí Minh) và cơ sở dữ liệu trung tâm một cách kịp thời, chính xác. Khi phát sinh các nghiệp vụ như nhập kho, xuất kho hoặc điều chuyển hàng hóa, những thông tin liên quan cần được ghi nhận và truyền đến các thành phần có liên quan để phục vụ việc theo dõi và quản lý tập trung.
Do các chi nhánh hoạt động trên những cơ sở dữ liệu riêng biệt, dữ liệu không thể tự động cập nhật đồng thời như trong một cơ sở dữ liệu tập trung duy nhất. Vì vậy, hệ thống cần có cơ chế trao đổi dữ liệu thông qua Kafka, sử dụng Producer để gửi sự kiện và Consumer để tiếp nhận, xử lý sự kiện từ các Topic tương ứng.
Ngoài ra, hệ thống cần theo dõi trạng thái truyền nhận dữ liệu nhằm phát hiện những sự kiện chưa được xử lý hoặc quá trình đồng bộ gặp lỗi. Trong trường hợp kết nối mạng bị gián đoạn hoặc Consumer tạm thời không hoạt động, hệ thống cần có khả năng tiếp tục xử lý những sự kiện chưa hoàn thành khi điều kiện hoạt động được khôi phục.
2. Đảm bảo tính toàn vẹn dữ liệu
Tính toàn vẹn dữ liệu là yêu cầu quan trọng đối với hệ thống quản lý kho vì mọi sai lệch về số lượng hàng hóa đều có thể ảnh hưởng trực tiếp đến hoạt động nhập, xuất và điều chuyển giữa các chi nhánh.
Hệ thống cần đảm bảo các thông tin được ghi nhận chính xác, tuân thủ những quy tắc nghiệp vụ đã thiết lập. Ví dụ, khi thực hiện xuất kho, số lượng hàng xuất không được vượt quá số lượng tồn kho có thể sử dụng. Khi nhập kho, số lượng hàng hóa phải được ghi nhận chính xác theo chứng từ nhập. Các thông tin về sản phẩm, kho hàng và chứng từ giao dịch cần được kiểm tra trước khi lưu vào cơ sở dữ liệu.
Đối với nghiệp vụ điều chuyển, tính toàn vẹn dữ liệu cần được đảm bảo tại cả kho gửi và kho nhận. Khi một chi nhánh xuất hàng để điều chuyển, số lượng tồn kho tại kho gửi phải được cập nhật tương ứng. Sau khi kho nhận xác nhận hàng hóa, hệ thống mới thực hiện ghi nhận số lượng hàng thực tế nhận được. Các trạng thái giao dịch cần được theo dõi để tránh tình trạng hàng hóa bị ghi nhận sai lệch hoặc cập nhật không đúng trình tự.
Do các cơ sở dữ liệu hoạt động độc lập, hệ thống không thể sử dụng một giao dịch cơ sở dữ liệu duy nhất để đảm bảo tính nguyên tử cho toàn bộ quá trình điều chuyển. Vì vậy, cần có cơ chế quản lý giao dịch phân tán và xử lý các trường hợp phát sinh lỗi trong quá trình thực hiện.
3. Đảm bảo khả năng mở rộng
Hệ thống cần được thiết kế theo hướng có thể mở rộng khi số lượng chi nhánh, người dùng, sản phẩm và giao dịch ngày càng tăng. Việc bổ sung một chi nhánh mới không nên yêu cầu thay đổi toàn bộ kiến trúc hoặc ảnh hưởng lớn đến hoạt động của các chi nhánh hiện tại.
Mỗi chi nhánh được tổ chức với cơ sở dữ liệu PostgreSQL riêng, giúp phân tách dữ liệu và hoạt động quản lý tại từng địa điểm. Khi cần mở rộng hệ thống, có thể triển khai thêm cơ sở dữ liệu cho chi nhánh mới và bổ sung các thông tin kết nối tương ứng với hệ thống trung tâm.
Bên cạnh đó, các thành phần Backend, Kafka và cơ sở dữ liệu cần được tổ chức độc lập để thuận tiện cho việc nâng cấp và mở rộng. Kafka hỗ trợ tiếp nhận và phân phối các sự kiện giữa những thành phần trong hệ thống, giúp giảm sự phụ thuộc trực tiếp giữa bên gửi và bên nhận dữ liệu.
Việc sử dụng Docker và Docker Compose cũng hỗ trợ quá trình triển khai các thành phần trong môi trường container, giúp việc cấu hình, khởi chạy và quản lý hệ thống thuận tiện hơn khi cần bổ sung hoặc thay đổi môi trường triển khai.
4. Đảm bảo phân quyền và bảo mật
Hệ thống cần đảm bảo thông tin và chức năng quản lý kho chỉ được truy cập bởi những người dùng có quyền phù hợp. Mỗi tài khoản cần được xác định vai trò cụ thể để giới hạn các thao tác có thể thực hiện, tránh việc người dùng truy cập hoặc thay đổi dữ liệu ngoài phạm vi trách nhiệm.
Các vai trò chính trong hệ thống bao gồm:
	Nhân viên kho: Thực hiện các nghiệp vụ được phân công như quản lý thông tin hàng hóa, lập phiếu nhập kho, phiếu xuất kho và tạo yêu cầu điều chuyển.
	Quản lý kho: Theo dõi hoạt động của kho, kiểm tra và phê duyệt các yêu cầu nghiệp vụ theo quyền được cấp.
	Quản trị viên: Quản lý tài khoản, phân quyền, cấu hình và theo dõi hoạt động chung của hệ thống.
Ngoài việc phân quyền theo chức năng, hệ thống cần kiểm soát phạm vi dữ liệu mà người dùng được phép truy cập. Nhân viên và quản lý tại mỗi chi nhánh cần được giới hạn quyền thao tác đối với dữ liệu thuộc phạm vi quản lý của mình, trong khi quản trị viên có thể được cấp quyền theo dõi thông tin trên toàn hệ thống.
Các thông tin đăng nhập và dữ liệu trao đổi giữa các thành phần cần được bảo vệ nhằm hạn chế nguy cơ truy cập trái phép, thay đổi dữ liệu hoặc làm lộ thông tin trong quá trình vận hành.
5. Hạn chế mất mát và ghi nhận trùng dữ liệu
Trong hệ thống phân tán, quá trình trao đổi dữ liệu giữa các chi nhánh và cơ sở dữ liệu trung tâm có thể gặp các sự cố như mất kết nối mạng, dịch vụ gửi hoặc nhận dữ liệu bị dừng đột ngột, hoặc một sự kiện được gửi lại nhiều lần. Những tình huống này có thể dẫn đến việc dữ liệu không được cập nhật hoặc một nghiệp vụ bị ghi nhận trùng lặp.
Để hạn chế những vấn đề trên, hệ thống sử dụng Outbox Pattern nhằm đảm bảo sự kiện cần đồng bộ được ghi nhận cùng với giao dịch nghiệp vụ trong cơ sở dữ liệu. Sau đó, thành phần xử lý Outbox sẽ lấy các sự kiện đã được ghi nhận và gửi đến Kafka để các Consumer tiếp nhận và xử lý.
Cách tiếp cận này giúp hạn chế tình trạng giao dịch nghiệp vụ đã được lưu thành công nhưng sự kiện tương ứng chưa được gửi đi do xảy ra lỗi trong quá trình truyền dữ liệu.
Bên cạnh đó, hệ thống cần có cơ chế nhận diện sự kiện đã được xử lý thông qua mã định danh sự kiện hoặc thông tin giao dịch. Khi một sự kiện được gửi lại do lỗi mạng hoặc cơ chế thử lại, Consumer cần kiểm tra để tránh thực hiện cùng một thao tác nhiều lần.
Nhờ đó, hệ thống có thể nâng cao độ tin cậy của quá trình đồng bộ và hạn chế những sai lệch dữ liệu phát sinh từ việc truyền nhận sự kiện.
6. Đảm bảo khả năng xử lý lỗi trong giao dịch phân tán
Nghiệp vụ điều chuyển hàng hóa giữa các chi nhánh là một giao dịch có nhiều bước thực hiện trên các cơ sở dữ liệu khác nhau. Vì vậy, quá trình này có thể phát sinh lỗi khi một chi nhánh mất kết nối, một bước xử lý không thành công hoặc kho nhận xác nhận số lượng hàng hóa không đúng với số lượng đã xuất.
Hệ thống cần có cơ chế theo dõi trạng thái của từng giao dịch điều chuyển, xác định bước đã hoàn thành, bước đang thực hiện và bước xảy ra lỗi. Điều này giúp quản trị viên có thể kiểm tra nguyên nhân và xác định phương án xử lý phù hợp.
Để đáp ứng yêu cầu này, hệ thống sử dụng Saga Pattern nhằm quản lý vòng đời của giao dịch phân tán. Thay vì thực hiện toàn bộ quy trình trong một giao dịch cơ sở dữ liệu duy nhất, Saga chia quá trình điều chuyển thành nhiều giao dịch nhỏ. Mỗi giao dịch nhỏ được thực hiện tại một thành phần hoặc cơ sở dữ liệu tương ứng.
Trong trường hợp một bước xử lý thất bại sau khi các bước trước đó đã hoàn thành, hệ thống có thể thực hiện các hành động bù (Compensating Transactions) để khôi phục hoặc điều chỉnh trạng thái dữ liệu theo quy tắc nghiệp vụ.
Ví dụ, khi một yêu cầu điều chuyển đã được xác nhận xuất hàng tại kho gửi nhưng quá trình tiếp nhận tại kho nhận xảy ra sự cố, hệ thống cần ghi nhận trạng thái giao dịch, xác định nguyên nhân và thực hiện phương án xử lý phù hợp. Không nên tự động xem giao dịch là hoàn thành khi chưa có xác nhận nhận hàng hợp lệ.
Việc sử dụng Saga giúp hạn chế tình trạng giao dịch bị bỏ dở, đồng thời hỗ trợ quản lý các nghiệp vụ liên quan đến nhiều cơ sở dữ liệu độc lập.
7. Đảm bảo khả năng giám sát hệ thống
Do hệ thống được triển khai trên nhiều chi nhánh và sử dụng các thành phần trao đổi dữ liệu độc lập, việc giám sát hoạt động là cần thiết để phát hiện và xử lý kịp thời những sự cố phát sinh.
Hệ thống cần lưu lại thông tin về các hoạt động quan trọng như đăng nhập, nhập kho, xuất kho, phê duyệt phiếu, điều chuyển hàng hóa và quá trình đồng bộ dữ liệu. Các thông tin này cần bao gồm mã giao dịch, thời gian thực hiện, người thực hiện, chi nhánh liên quan và trạng thái xử lý khi phù hợp.
Đối với quá trình trao đổi dữ liệu qua Kafka, hệ thống cần theo dõi trạng thái sự kiện như đã gửi, đang chờ xử lý, đã xử lý hoặc xử lý thất bại. Những sự kiện gặp lỗi cần được ghi nhận để phục vụ việc kiểm tra và xử lý lại khi cần thiết.
Đối với các giao dịch điều chuyển, hệ thống sử dụng thông tin giám sát Saga để theo dõi trạng thái của từng bước trong quy trình. Khi giao dịch phát sinh lỗi hoặc cần thực hiện hành động bù, thông tin tương ứng cần được lưu lại để quản trị viên có thể kiểm tra.
Thông qua cơ chế giám sát, hệ thống giúp người quản trị nắm bắt tình trạng hoạt động của các chi nhánh, phát hiện những giao dịch bất thường và hỗ trợ quá trình kiểm tra, khắc phục sự cố.
2.3. Phân tích nghiệp vụ hệ thống
Hệ thống quản lý kho hàng nhiều chi nhánh được xây dựng nhằm hỗ trợ các hoạt động quản lý hàng hóa tại ba chi nhánh Hà Nội, Đà Nẵng và TP. Hồ Chí Minh. Mỗi chi nhánh có cơ sở dữ liệu riêng để quản lý các nghiệp vụ phát sinh tại kho. Đồng thời, hệ thống có cơ sở dữ liệu trung tâm để tiếp nhận thông tin, theo dõi hoạt động và hỗ trợ điều phối hàng hóa giữa các chi nhánh.
Các nghiệp vụ chính của hệ thống bao gồm đăng nhập và phân quyền, nhập kho, xuất kho, phê duyệt phiếu xuất, quản lý tồn kho, điều chuyển hàng hóa và phân tích dự báo nhu cầu.
2.3.1. Quy trình đăng nhập và phân quyền
Quy trình đăng nhập và phân quyền được thực hiện nhằm xác định danh tính người dùng và kiểm soát quyền truy cập vào các chức năng của hệ thống.
Khi truy cập hệ thống, người dùng nhập tên đăng nhập và mật khẩu. Backend tiếp nhận thông tin, kiểm tra tài khoản trong cơ sở dữ liệu và xác thực thông tin đăng nhập.
Nếu thông tin không hợp lệ, hệ thống thông báo lỗi và yêu cầu người dùng nhập lại. Nếu thông tin chính xác, hệ thống xác định vai trò và quyền hạn tương ứng của tài khoản để cho phép truy cập các chức năng phù hợp.
Các vai trò chính bao gồm:
	Nhân viên kho: Thực hiện các nghiệp vụ được phân công như quản lý thông tin hàng hóa, lập phiếu nhập kho, phiếu xuất kho và tạo yêu cầu điều chuyển.
	Quản lý kho: Theo dõi hoạt động kho, kiểm tra và phê duyệt các phiếu xuất hoặc yêu cầu nghiệp vụ theo quyền được cấp.
	Nhân viên điều phối: Theo dõi tình hình hàng hóa tại các chi nhánh, tiếp nhận và xử lý các yêu cầu điều chuyển, phối hợp giữa kho gửi và kho nhận, theo dõi trạng thái vận chuyển và xác nhận kết quả điều chuyển theo quyền được phân công.
	Quản trị viên: Quản lý tài khoản, phân quyền và theo dõi hoạt động chung của hệ thống.
Việc phân quyền giúp hạn chế truy cập trái phép và đảm bảo mỗi người dùng chỉ thực hiện những thao tác phù hợp với nhiệm vụ được giao.
2.3.2. Quy trình nhập kho
Quy trình nhập kho được thực hiện khi chi nhánh tiếp nhận hàng hóa từ nhà cung cấp hoặc các nguồn nhập hàng khác.
Quy trình bắt đầu khi nhân viên kho tiếp nhận hàng hóa và kiểm tra thông tin sản phẩm, số lượng thực tế. Sau đó, nhân viên tạo phiếu nhập kho trên hệ thống, bao gồm thông tin nhà cung cấp, sản phẩm và số lượng nhập.
Hệ thống tiếp nhận thông tin phiếu nhập và kiểm tra tính hợp lệ của dữ liệu. Nếu thông tin hợp lệ, phiếu nhập được xác nhận và lưu vào cơ sở dữ liệu của chi nhánh. Số lượng tồn kho của các sản phẩm được cập nhật tương ứng với số lượng hàng hóa thực tế được nhập.
Sau khi hoàn thành giao dịch, thông tin nhập kho được ghi nhận để phục vụ tra cứu, thống kê và đồng bộ với cơ sở dữ liệu trung tâm.
Quy trình này giúp quản lý chính xác lượng hàng hóa được bổ sung vào kho, đồng thời lưu lại lịch sử giao dịch để phục vụ việc kiểm tra và đối chiếu khi cần thiết.
2.3.3. Quy trình xuất kho
Quy trình xuất kho được thực hiện khi phát sinh nhu cầu lấy hàng ra khỏi kho để phục vụ hoạt động kinh doanh, giao hàng hoặc các mục đích khác.
Đầu tiên, nhân viên kho tiếp nhận yêu cầu xuất hàng và tạo phiếu xuất trên hệ thống. Phiếu xuất bao gồm các thông tin về sản phẩm, số lượng cần xuất và các thông tin liên quan.
Sau khi nhận được yêu cầu, hệ thống kiểm tra thông tin sản phẩm và số lượng tồn kho hiện tại. Nếu số lượng tồn kho không đáp ứng yêu cầu, hệ thống thông báo để người dùng điều chỉnh phiếu xuất. Nếu số lượng hợp lệ, phiếu xuất được chuyển sang trạng thái chờ phê duyệt theo quy trình nghiệp vụ.
Sau khi phiếu được phê duyệt, nhân viên tiến hành xuất hàng và xác nhận giao dịch trên hệ thống. Hệ thống cập nhật số lượng tồn kho tương ứng, đồng thời lưu thông tin giao dịch xuất kho vào cơ sở dữ liệu.
Quy trình này giúp kiểm soát số lượng hàng hóa trước khi xuất, hạn chế tình trạng xuất vượt quá số lượng tồn kho và đảm bảo các giao dịch được ghi nhận đầy đủ.
2.3.4. Quy trình phê duyệt phiếu xuất
Quy trình phê duyệt phiếu xuất được xây dựng nhằm đảm bảo các hoạt động xuất hàng được kiểm soát trước khi thực hiện.
Sau khi nhân viên lập phiếu xuất, hệ thống chuyển phiếu sang trạng thái chờ duyệt. Quản lý kho truy cập danh sách phiếu xuất đang chờ xử lý để kiểm tra thông tin sản phẩm, số lượng và lý do xuất hàng.
Sau khi kiểm tra, quản lý có thể thực hiện một trong các thao tác sau:
	Phê duyệt: Nếu thông tin hợp lệ, quản lý xác nhận phê duyệt phiếu xuất. Phiếu được chuyển sang bước thực hiện xuất hàng.
	Từ chối: Nếu phiếu không đáp ứng yêu cầu, quản lý từ chối và ghi nhận lý do. Phiếu không được thực hiện xuất hàng.
	Yêu cầu chỉnh sửa: Nếu thông tin chưa chính xác, quản lý có thể yêu cầu nhân viên điều chỉnh lại phiếu theo quy trình được hệ thống hỗ trợ.
Sau khi có kết quả xử lý, hệ thống cập nhật trạng thái phiếu và lưu lại thông tin người phê duyệt, thời gian thực hiện và kết quả xử lý.
Quy trình này giúp tăng khả năng kiểm soát hoạt động xuất kho, hạn chế sai sót và đảm bảo các hoạt động xuất hàng được thực hiện theo đúng quyền hạn.
2.3.5. Quy trình kiểm tra và cập nhật tồn kho
Quy trình quản lý tồn kho được thực hiện nhằm theo dõi số lượng hàng hóa hiện có tại từng chi nhánh. Số lượng tồn kho được cập nhật dựa trên các giao dịch nhập kho, xuất kho và điều chuyển hàng hóa.
Khi phát sinh giao dịch, hệ thống xác định sản phẩm, chi nhánh và số lượng hàng hóa liên quan. Sau đó, hệ thống kiểm tra số lượng tồn kho hiện tại trước khi thực hiện cập nhật.
Nguyên tắc cập nhật tồn kho được xác định như sau:
	Khi nhập kho thành công, số lượng tồn kho tăng tương ứng với số lượng hàng nhập.
	Khi xuất kho thành công, số lượng tồn kho giảm tương ứng với số lượng hàng xuất.
	Khi điều chuyển hàng hóa, số lượng tồn kho tại kho gửi giảm và số lượng tại kho nhận tăng theo kết quả giao nhận thực tế.
	Mỗi giao dịch cần được lưu lại để phục vụ kiểm tra và đối chiếu khi phát sinh sai lệch.
Công thức xác định số lượng tồn kho:
Tồn cuối=Tồn đầu+Nhập-Xuất
Trong đó, số lượng tồn kho được quản lý riêng tại từng chi nhánh. Việc cập nhật cần được thực hiện theo đúng trình tự nghiệp vụ nhằm tránh ghi nhận sai số lượng hoặc phát sinh tồn kho âm.
Ngoài ra, dữ liệu tồn kho tại các chi nhánh được trao đổi với cơ sở dữ liệu trung tâm để hỗ trợ theo dõi tình hình hàng hóa trên toàn hệ thống.
2.3.6. Quy trình điều chuyển hàng hóa
Quy trình điều chuyển hàng hóa được thực hiện khi một chi nhánh có nhu cầu bổ sung sản phẩm từ chi nhánh khác. Mục tiêu là tận dụng lượng hàng hóa dư thừa tại một kho để đáp ứng nhu cầu tại kho còn thiếu, hạn chế việc nhập thêm hàng khi hệ thống vẫn còn nguồn hàng có thể điều chuyển.
Cả ba chi nhánh Hà Nội, Đà Nẵng và TP. Hồ Chí Minh đều có vai trò tương đương. Bất kỳ chi nhánh nào cũng có thể là kho gửi hoặc kho nhận tùy theo tình hình tồn kho và nhu cầu thực tế.
Quy trình điều chuyển gồm các bước:
	Tạo yêu cầu điều chuyển: Chi nhánh có nhu cầu tạo yêu cầu điều chuyển, xác định kho gửi, kho nhận, sản phẩm và số lượng cần chuyển.
	Kiểm tra và phê duyệt: Hệ thống kiểm tra thông tin yêu cầu và số lượng hàng hóa có thể điều chuyển tại kho gửi. Yêu cầu được chuyển đến người có thẩm quyền xử lý.
	Xác nhận xuất hàng: Sau khi được phê duyệt, kho gửi xác nhận xuất hàng và cập nhật số lượng tồn kho tương ứng.
	Ghi nhận vận chuyển: Hệ thống cập nhật trạng thái giao dịch để theo dõi quá trình hàng hóa đang được vận chuyển.
	Xác nhận nhận hàng: Kho nhận kiểm tra số lượng và tình trạng hàng hóa thực tế, sau đó xác nhận kết quả tiếp nhận.
	Cập nhật kết quả: Hệ thống cập nhật số lượng tồn kho tại kho nhận theo số lượng thực tế được xác nhận và ghi nhận trạng thái cuối cùng của giao dịch.
Do quy trình điều chuyển liên quan đến nhiều cơ sở dữ liệu độc lập, hệ thống sử dụng Saga Pattern để quản lý trạng thái giao dịch và hỗ trợ xử lý khi có lỗi phát sinh.
Trong quá trình thực hiện, mỗi bước của giao dịch được ghi nhận trạng thái. Nếu một bước thất bại, hệ thống xác định trạng thái hiện tại để lựa chọn phương án xử lý phù hợp, bao gồm việc thực hiện hành động bù (Compensating Transactions) khi cần thiết.
Bên cạnh đó, các sự kiện liên quan đến giao dịch được ghi nhận thông qua cơ chế Outbox và trao đổi qua Kafka, giúp tăng độ tin cậy khi truyền nhận thông tin giữa các thành phần hệ thống.
2.3.7. Quy trình phân tích và dự báo
Quy trình phân tích và dự báo được xây dựng nhằm khai thác dữ liệu phát sinh từ hoạt động quản lý kho tại các chi nhánh, từ đó hỗ trợ đánh giá tình hình tiêu thụ và dự đoán nhu cầu hàng hóa trong thời gian tiếp theo.
Quy trình gồm các bước:
	Thu thập dữ liệu: Hệ thống lấy dữ liệu liên quan đến lịch sử nhập kho, xuất kho, tồn kho và thông tin sản phẩm từ các chi nhánh.
	Tiền xử lý dữ liệu: Dữ liệu được kiểm tra, loại bỏ các bản ghi không hợp lệ, xử lý giá trị thiếu và chuẩn hóa định dạng.
	Phân tích dữ liệu: Thực hiện thống kê số lượng hàng hóa đã xuất, mức tiêu thụ và sự biến động nhu cầu theo thời gian tại từng chi nhánh.
	Dự báo nhu cầu: Sử dụng các thuật toán học máy để phân tích dữ liệu lịch sử và dự đoán nhu cầu sản phẩm trong tương lai.
	Đánh giá kết quả: So sánh kết quả dự báo với dữ liệu thực tế để đánh giá mức độ phù hợp của mô hình.
	Đề xuất điều chuyển: Dựa trên nhu cầu dự báo và số lượng tồn kho hiện tại, hệ thống xác định các sản phẩm có nguy cơ thiếu hụt hoặc dư thừa tại từng chi nhánh, từ đó hỗ trợ đưa ra đề xuất điều chuyển.
Thông qua quy trình này, hệ thống không chỉ hỗ trợ quản lý số lượng hàng hóa hiện tại mà còn cung cấp thông tin tham khảo để các chi nhánh chủ động chuẩn bị nguồn hàng và phối hợp điều chuyển khi cần thiết.
2.4. Phân tích chức năng hệ thống
Hệ thống quản lý kho hàng nhiều chi nhánh được xây dựng nhằm hỗ trợ các hoạt động quản lý hàng hóa, nhập xuất kho, điều chuyển và theo dõi tồn kho tại ba chi nhánh Hà Nội, Đà Nẵng và TP. Hồ Chí Minh. Để xác định rõ phạm vi và cách thức hoạt động của hệ thống, cần tiến hành phân tích các chức năng thông qua biểu đồ phân cấp chức năng (BFD), biểu đồ luồng dữ liệu (DFD) và biểu đồ Use Case.
Việc phân tích chức năng giúp xác định các nhóm nghiệp vụ chính, mối quan hệ giữa người dùng với hệ thống và luồng dữ liệu được trao đổi giữa các thành phần. Đặc biệt, đối với hệ thống phân tán, cần làm rõ quá trình trao đổi dữ liệu giữa các chi nhánh, cơ sở dữ liệu trung tâm và cơ chế quản lý giao dịch điều chuyển hàng hóa.
2.4.1. Biểu đồ phân cấp chức năng BFD
Biểu đồ phân cấp chức năng (Business Function Diagram – BFD) được sử dụng để phân chia hệ thống thành các nhóm chức năng chính và những chức năng con tương ứng. Biểu đồ giúp xác định phạm vi hoạt động của hệ thống và mối quan hệ phân cấp giữa các chức năng.
Hệ thống được chia thành các nhóm chức năng chính sau:
1. Quản lý kho và sản phẩm
	1.1. Quản lý kho.
	1.2. Quản lý nhóm sản phẩm.
	1.3. Quản lý sản phẩm.
	1.4. Quản lý người dùng.
2. Nhập – xuất hàng
	2.1. Lập phiếu nhập.
	2.2. Xử lý nhập kho.
	2.3. Lập phiếu xuất.
	2.4. Xử lý xuất kho.
3. Quản lý tồn kho
	3.1. Theo dõi tồn kho.
	3.2. Ghi nhận biến động tồn.
	3.3. Kiểm kê và điều chỉnh.
	3.4. Xem lịch sử tồn kho.
4. Điều chuyển liên chi nhánh
	4.1. Tạo yêu cầu điều chuyển.
	4.2. Phê duyệt điều chuyển.
	4.3. Xuất và vận chuyển hàng.
	4.4. Nhận hàng và xử lý chênh lệch.

5. Phân tích – dự báo
	5.1. Thu thập và đồng bộ dữ liệu.
	5.2. Kho dữ liệu và báo cáo.
	5.3. Dự báo nhu cầu.
	5.4. Khuyến nghị điều chuyển.
 
Hình 2.6. Biều đồ phân cấp chức năng
Biểu đồ BFD thể hiện toàn bộ các nhóm chức năng của hệ thống, trong đó chức năng quản lý đồng bộ và giám sát dữ liệu đóng vai trò quan trọng đối với hoạt động trao đổi thông tin giữa các chi nhánh và cơ sở dữ liệu trung tâm.
2.4.2. Biểu đồ ngữ cảnh DFD
Biểu đồ ngữ cảnh DFD (Data Flow Diagram – Context Diagram) được sử dụng để mô tả hệ thống ở mức tổng quát, xác định ranh giới hệ thống, các tác nhân bên ngoài và luồng dữ liệu trao đổi giữa các tác nhân với hệ thống.
Trong đề tài, hệ thống quản lý kho hàng nhiều chi nhánh được xem là một tiến trình xử lý duy nhất. Các tác nhân bên ngoài bao gồm:
	Nhân viên kho: Gửi thông tin đăng nhập, yêu cầu nhập kho, xuất kho, cập nhật thông tin hàng hóa và tra cứu tồn kho.
	Quản lý kho: Tiếp nhận thông tin phiếu xuất, thực hiện phê duyệt hoặc từ chối và theo dõi tình hình hoạt động của kho.
	Nhân viên điều phối: Theo dõi nhu cầu hàng hóa giữa các chi nhánh, tiếp nhận và xử lý yêu cầu điều chuyển, theo dõi trạng thái giao nhận.
	Quản trị viên: Quản lý tài khoản, phân quyền và theo dõi hoạt động chung của hệ thống.
Hệ thống tiếp nhận các yêu cầu từ người dùng, thực hiện xử lý nghiệp vụ và trả về kết quả tương ứng. Các thông tin về nhập kho, xuất kho, tồn kho và điều chuyển được lưu trữ tại các cơ sở dữ liệu chi nhánh, đồng thời được trao đổi với cơ sở dữ liệu trung tâm thông qua cơ chế đồng bộ dữ liệu.
Biểu đồ ngữ cảnh giúp xác định các đối tượng tương tác với hệ thống và phạm vi trao đổi thông tin trước khi đi vào phân tích chi tiết các tiến trình xử lý bên trong.
 
Hình 2.7. BFD mức ngữ cảnh
2.4.3. DFD mức ngữ cảnh
DFD mức 1 phân rã chi tiết các tiến trình ở mức 0 thành những tiến trình nhỏ hơn. Qua đó, biểu đồ mô tả cụ thể hơn cách thức tiếp nhận, xử lý và lưu trữ dữ liệu trong từng nhóm chức năng của hệ thống.
a. DFD mức 1 – Chức năng 1.0: Quản lý kho và sản phẩm
Chức năng 1.0 được phân rã thành 4 tiến trình:
	1.1. Quản lý kho: Quản lý thông tin kho và danh sách các kho trong hệ thống.
	1.2. Quản lý nhóm sản phẩm: Quản lý thông tin nhóm sản phẩm và phân loại hàng hóa.
	1.3. Quản lý sản phẩm: Thêm, sửa, cập nhật và tra cứu thông tin sản phẩm.
	1.4. Quản lý người dùng: Quản lý tài khoản và thông tin phân quyền người dùng.
Các thông tin được lưu trữ tại D1 – Kho và sản phẩm, D4 – Người dùng. Quản trị viên là tác nhân thực hiện các thao tác quản lý và cập nhật dữ liệu.
 Hình 2.7. Hình 2.8. DFD mức 1 – Chức năng quản lý kho và sản phẩm.
b. DFD mức 1 – Chức năng 2.0: Nhập – xuất hàng
Chức năng 2.0 được phân rã thành 4 tiến trình:
	2.1. Lập phiếu nhập: Tiếp nhận thông tin hàng hóa từ nhà cung cấp và lập phiếu nhập kho.
	2.2. Xử lý nhập kho: Kiểm tra thông tin phiếu, xác nhận nhập hàng và ghi nhận giao dịch.
	2.3. Lập phiếu xuất: Tiếp nhận yêu cầu xuất hàng từ khách hàng và lập phiếu xuất kho.
	2.4. Xử lý xuất kho: Kiểm tra số lượng tồn khả dụng, thực hiện phê duyệt và xác nhận xuất hàng.
Thông tin sản phẩm được tra cứu từ D1 – Kho và sản phẩm. Các phiếu nhập, phiếu xuất được lưu tại D2 – Phiếu nhập – xuất. Sau khi nghiệp vụ được xác nhận, dữ liệu được sử dụng để cập nhật số lượng tồn kho.
 Hình 2.8. Hình 2.9. DFD mức 1 – Chức năng nhập – xuất hàng.
c. DFD mức 1 – Chức năng 3.0: Quản lý tồn kho
Chức năng 3.0 được phân rã thành 4 tiến trình:
	3.1. Theo dõi tồn kho: Theo dõi số lượng hàng hóa hiện có tại từng chi nhánh.
	3.2. Ghi nhận biến động tồn: Tiếp nhận dữ liệu phát sinh từ các nghiệp vụ nhập, xuất và ghi nhận thay đổi số lượng hàng hóa.
	3.3. Kiểm kê và điều chỉnh: Tiếp nhận kết quả kiểm kê, đối chiếu số lượng thực tế với số liệu trên hệ thống và ghi nhận điều chỉnh sau khi được xác nhận.
	3.4. Xem lịch sử tồn kho: Tra cứu lịch sử biến động và các lần thay đổi số lượng hàng hóa.
Các tiến trình sử dụng dữ liệu từ D2 – Phiếu nhập – xuất, D3 – Tồn kho và D5 – Lịch sử tồn kho. Nhân viên kho là đối tượng trực tiếp thực hiện các nghiệp vụ kiểm kê và theo dõi tồn kho.
 Hình 2.9. Hình 2.10. DFD mức 1 – Chức năng quản lý tồn kho.
d DFD mức 1 – Chức năng 4.0: Điều chuyển liên chi nhánh
Chức năng 4.0 được phân rã thành 4 tiến trình:
	4.1. Tạo yêu cầu điều chuyển: Tiếp nhận nhu cầu hàng hóa và thông tin tồn kho để xác định chi nhánh cần nhận và chi nhánh có thể cung cấp hàng.
	4.2. Phê duyệt điều chuyển: Kiểm tra thông tin và phê duyệt phương án điều chuyển.
	4.3. Xuất và vận chuyển hàng: Chi nhánh xuất kiểm tra, xác nhận xuất hàng và thực hiện vận chuyển đến chi nhánh nhận.
	4.4. Nhận hàng và xử lý chênh lệch: Chi nhánh nhận kiểm tra số lượng hàng thực tế, xác nhận kết quả nhận hàng và ghi nhận sai lệch nếu có.
Các tiến trình sử dụng thông tin tồn kho từ D3 – Tồn kho. Nhân viên điều phối hoặc quản lý chi nhánh tham gia xử lý yêu cầu và theo dõi kết quả điều chuyển.
 
Hình 2.11. DFD mức 1 – Chức năng điều chuyển liên chi nhánh.
e) DFD mức 1 – Chức năng 5.0: Phân tích – dự báo
Chức năng 5.0 được phân rã thành 4 tiến trình:
	5.1. Thu thập và đồng bộ dữ liệu: Tiếp nhận dữ liệu từ các chi nhánh, tổng hợp và chuẩn hóa dữ liệu phục vụ phân tích.
	5.2. Kho dữ liệu và báo cáo: Lưu trữ dữ liệu đã xử lý, xây dựng báo cáo thống kê về tình hình nhập, xuất và tồn kho.
	5.3. Dự báo nhu cầu: Sử dụng dữ liệu lịch sử để phân tích xu hướng và dự báo nhu cầu hàng hóa trong tương lai.
	5.4. Khuyến nghị điều chuyển: Dựa trên kết quả dự báo và tình hình tồn kho để đề xuất phương án điều chuyển hàng hóa giữa các chi nhánh.
Kết quả phân tích, dự báo và khuyến nghị được cung cấp cho ban giám đốc nhằm hỗ trợ theo dõi hoạt động và ra quyết định quản lý.
 Hình 2.11. Hình 2.12. DFD mức 1 – Chức năng phân tích và dự báo.
2.4.4. Biểu đồ Use Case tổng quát
Biểu đồ Use Case tổng quát được sử dụng để mô tả mối quan hệ giữa các tác nhân và những chức năng mà hệ thống cung cấp. Thông qua biểu đồ, có thể xác định phạm vi hoạt động của hệ thống, vai trò của từng đối tượng sử dụng và các nghiệp vụ chính được hỗ trợ.
Dựa trên kết quả phân tích yêu cầu và biểu đồ phân cấp chức năng (BFD), nhóm xây dựng biểu đồ Use Case tổng quát cho hệ thống quản lý kho hàng đa chi nhánh. Các chức năng được tổ chức thành 5 nhóm chính: quản lý kho và sản phẩm, nhập – xuất hàng, quản lý tồn kho, điều chuyển liên chi nhánh và phân tích – dự báo.
Các tác nhân tham gia bao gồm:
	Quản trị viên: Quản lý thông tin kho, sản phẩm, tài khoản và phân quyền người dùng.
	Nhân viên kho: Thực hiện các nghiệp vụ nhập kho, xuất kho, kiểm kê, theo dõi tồn kho và xác nhận giao nhận.
	Quản lý kho: Kiểm tra, phê duyệt phiếu nhập, phiếu xuất và xác nhận các nghiệp vụ điều chỉnh tồn kho.
	Nhân viên điều phối: Theo dõi tồn kho giữa các chi nhánh, tạo phiếu điều chuyển tại Central và theo dõi quá trình điều chuyển.
	Ban quản lý doanh nghiệp: Khai thác báo cáo, xem kết quả phân tích, dự báo nhu cầu và khuyến nghị điều chuyển.
	Nhà cung cấp: Cung cấp hàng hóa và thông tin liên quan đến nghiệp vụ nhập kho.
	Khách hàng: Phát sinh yêu cầu mua hàng và tiếp nhận hàng hóa từ doanh nghiệp.
Biểu đồ Use Case tổng quát thể hiện các tác nhân tương tác với hệ thống thông qua những chức năng tương ứng với nhiệm vụ được phân công. Các chức năng được phân nhóm nhằm đảm bảo tính rõ ràng và thuận tiện cho quá trình phân tích, thiết kế chi tiết.
 Hình 3.1. Hình 2.13. Biểu đồ Use Case tổng quát hệ thống quản lý kho hàng đa chi nhánh.
Thông qua biểu đồ, có thể thấy hệ thống hỗ trợ toàn bộ quy trình quản lý kho từ quản lý danh mục, nhập – xuất, kiểm kê, theo dõi tồn kho đến điều chuyển hàng hóa giữa các chi nhánh. Ngoài ra, hệ thống còn khai thác dữ liệu lịch sử để phân tích, dự báo nhu cầu và cung cấp thông tin hỗ trợ ban quản lý doanh nghiệp ra quyết định.
Biểu đồ này là cơ sở để nhóm tiếp tục phân rã và đặc tả các Use Case quan trọng trong phần tiếp theo.
2.4.5. Đặc tả các Use Case chính
Dựa trên biểu đồ Use Case tổng quát ở mục 3.2, hệ thống có nhiều chức năng phục vụ quản lý kho, nhập – xuất hàng, quản lý tồn kho, điều chuyển hàng hóa và phân tích – dự báo. Trong đó, báo cáo lựa chọn một số Use Case quan trọng để đặc tả chi tiết, tập trung vào các nghiệp vụ chính của hệ thống.
a. Use Case xử lý nhập kho
Thuộc tính	Mô tả
Tên Use Case	Xử lý nhập kho
Tác nhân chính	Quản lý kho
Tác nhân liên quan	Nhân viên kho, Nhà cung cấp
Mục đích	Ghi nhận hàng hóa nhập vào kho và cập nhật số lượng tồn kho.
Điều kiện tiên quyết	Người dùng đã đăng nhập; phiếu nhập đã được lập; thông tin sản phẩm và kho đã tồn tại.
Điều kiện hậu quyết	Phiếu nhập được xác nhận; số lượng tồn kho được cập nhật; thông tin nhập kho được lưu vào lịch sử.
Luồng sự kiện chính:
	Nhân viên kho tiếp nhận hàng hóa từ nhà cung cấp hoặc nguồn nhập hợp lệ.
	Nhân viên kiểm tra thông tin sản phẩm, số lượng và tình trạng hàng hóa.
	Nhân viên lập phiếu nhập trên hệ thống.
	Quản lý kho kiểm tra thông tin phiếu nhập.
	Quản lý kho xác nhận phiếu nhập.
	Hệ thống ghi nhận phiếu nhập và cập nhật số lượng tồn kho.
	Hệ thống lưu lịch sử nhập hàng và đồng bộ dữ liệu về Central.
Luồng sự kiện thay thế:
	Nếu thông tin hàng hóa hoặc số lượng không chính xác, quản lý kho yêu cầu nhân viên kiểm tra và chỉnh sửa.
	Nếu phiếu nhập không hợp lệ, quản lý kho từ chối xác nhận.
	Nếu mất kết nối với Central, dữ liệu được lưu tại cơ sở dữ liệu của chi nhánh và chờ đồng bộ lại.
b. Use Case xử lý xuất kho
Thuộc tính	Mô tả
Tên Use Case	Xử lý xuất kho
Tác nhân chính	Quản lý kho
Tác nhân liên quan	Nhân viên kho, Khách hàng
Mục đích	Kiểm soát hoạt động xuất hàng và đảm bảo số lượng xuất không vượt quá tồn kho khả dụng.
Điều kiện tiên quyết	Người dùng đã đăng nhập; sản phẩm tồn tại trong hệ thống; phiếu xuất đã được lập.
Điều kiện hậu quyết	Phiếu xuất được xử lý; số lượng tồn kho được cập nhật; lịch sử xuất hàng được lưu trữ.
Luồng sự kiện chính:
	Nhân viên kho tiếp nhận yêu cầu xuất hàng.
	Nhân viên kiểm tra thông tin sản phẩm và số lượng cần xuất.
	Nhân viên lập phiếu xuất trên hệ thống.
	Quản lý kho kiểm tra thông tin phiếu xuất.
	Hệ thống kiểm tra số lượng tồn kho khả dụng.
	Nếu số lượng đáp ứng yêu cầu, quản lý kho xác nhận phiếu xuất.
	Hệ thống ghi nhận giao dịch và trừ số lượng hàng đã xuất khỏi tồn kho.
	Hệ thống lưu lịch sử xuất hàng và đồng bộ dữ liệu về Central.
Luồng sự kiện thay thế:
	Nếu số lượng tồn kho không đủ, hệ thống thông báo không thể thực hiện xuất hàng.
	Nếu thông tin phiếu xuất không hợp lệ, quản lý kho yêu cầu chỉnh sửa hoặc từ chối phiếu.
	Nếu quá trình đồng bộ gặp lỗi, dữ liệu được lưu tại chi nhánh và chờ đồng bộ lại.
 
c. Use Case kiểm kê và điều chỉnh tồn kho
Thuộc tính	Mô tả
Tên Use Case	Kiểm kê và điều chỉnh
Tác nhân chính	Nhân viên kho
Tác nhân phối hợp	Quản lý kho
Mục đích	Kiểm tra số lượng hàng hóa thực tế và đối chiếu với số liệu trên hệ thống.
Điều kiện tiên quyết	Người dùng đã đăng nhập; kho và danh sách sản phẩm đã được khai báo.
Điều kiện hậu quyết	Kết quả kiểm kê được lưu; số lượng tồn kho được điều chỉnh nếu được xác nhận; lịch sử thay đổi được ghi nhận.
Luồng sự kiện chính:
	Nhân viên kho thực hiện kiểm kê hàng hóa tại kho.
	Nhân viên nhập số lượng thực tế của từng sản phẩm vào hệ thống.
	Hệ thống đối chiếu số lượng thực tế với số lượng tồn kho đang được ghi nhận.
	Hệ thống hiển thị các sản phẩm có chênh lệch.
	Nhân viên kho kiểm tra và ghi nhận nguyên nhân chênh lệch.
	Quản lý kho xem xét kết quả kiểm kê.
	Quản lý kho xác nhận điều chỉnh.
	Hệ thống cập nhật số lượng tồn kho và lưu lịch sử kiểm kê.
Luồng sự kiện thay thế:
	Nếu số lượng thực tế không có chênh lệch, hệ thống ghi nhận kết quả kiểm kê mà không cần điều chỉnh tồn kho.
	Nếu kết quả kiểm kê chưa hợp lý, quản lý kho yêu cầu kiểm tra lại.
	Nếu quản lý kho không xác nhận, hệ thống không thực hiện điều chỉnh số lượng tồn kho.
c. Use Case điều chuyển hàng hóa giữa các chi nhánh
Thuộc tính	Mô tả
Tên Use Case	Tạo yêu cầu điều chuyển
Tác nhân chính	Nhân viên điều phối
Tác nhân phối hợp	Nhân viên kho, Quản lý kho
Mục đích	Điều chuyển hàng hóa từ chi nhánh có lượng tồn kho dư thừa sang chi nhánh có nhu cầu bổ sung.
Điều kiện tiên quyết	Các chi nhánh đã được khai báo; dữ liệu tồn kho được đồng bộ về Central; sản phẩm tồn tại trong hệ thống.
Điều kiện hậu quyết	Phiếu điều chuyển được tạo và theo dõi; số lượng tồn kho tại các chi nhánh được cập nhật theo kết quả xuất và nhận hàng.
Luồng sự kiện chính:
	Nhân viên điều phối truy cập hệ thống Central để xem tình hình tồn kho của các chi nhánh.
	Hệ thống cung cấp thông tin tồn kho và nhu cầu hàng hóa tại từng chi nhánh.
	Nhân viên điều phối xác định chi nhánh cần nhận hàng và chi nhánh có khả năng cung cấp hàng.
	Nhân viên điều phối tạo yêu cầu điều chuyển, nhập sản phẩm, số lượng và kho nguồn, kho đích.
	Quản lý kho có liên quan xem xét và phê duyệt yêu cầu điều chuyển.
	Nhân viên kho tại chi nhánh nguồn kiểm tra hàng hóa và xác nhận xuất kho.
	Hệ thống cập nhật trạng thái điều chuyển và ghi nhận số lượng hàng đã xuất.
	Hàng hóa được vận chuyển đến chi nhánh nhận.
	Nhân viên kho tại chi nhánh đích kiểm tra số lượng hàng thực tế nhận được.
	Nhân viên kho xác nhận nhận hàng trên hệ thống.
	Hệ thống cập nhật tồn kho tại chi nhánh nhận và hoàn tất giao dịch điều chuyển.
	Central ghi nhận kết quả và theo dõi trạng thái toàn bộ quá trình điều chuyển.
Luồng sự kiện thay thế:
	Nếu kho nguồn không đủ hàng, hệ thống thông báo để điều phối viên điều chỉnh số lượng hoặc lựa chọn nguồn hàng khác.
	Nếu yêu cầu điều chuyển bị từ chối, hệ thống cập nhật trạng thái và lưu lý do từ chối.
	Nếu số lượng hàng thực nhận khác với số lượng đã xuất, hệ thống ghi nhận chênh lệch và chuyển giao dịch sang trạng thái cần xử lý.
- Nếu một chi nhánh mất kết nối, hệ thống tiếp tục theo dõi trạng thái giao dịch tại Central và chờ cập nhật khi kết nối được khôi phục.
d. Use Case thu thập và đồng bộ dữ liệu
Thuộc tính	Mô tả
Tên Use Case	Thu thập và đồng bộ dữ liệu
Tác nhân chính	Nhân viên điều phối
Tác nhân liên quan	Hệ thống quản lý kho tại các chi nhánh
Mục đích	Thu thập dữ liệu từ các chi nhánh và đồng bộ về Central phục vụ quản lý tập trung.
Điều kiện tiên quyết	Các cơ sở dữ liệu chi nhánh và Central đã được thiết lập; hệ thống có dữ liệu cần đồng bộ.
Điều kiện hậu quyết	Dữ liệu được đồng bộ thành công hoặc được lưu lại để tiếp tục đồng bộ khi có kết nối.
Luồng sự kiện chính:
	Hệ thống ghi nhận các dữ liệu phát sinh tại từng chi nhánh.
	Hệ thống kiểm tra trạng thái kết nối giữa chi nhánh và Central.
	Khi có kết nối, hệ thống gửi dữ liệu cần đồng bộ về Central.
	Central tiếp nhận và kiểm tra dữ liệu.
	Hệ thống kiểm tra các bản ghi trùng lặp và tính hợp lệ của dữ liệu.
	Dữ liệu hợp lệ được ghi nhận vào cơ sở dữ liệu Central.
	Hệ thống cập nhật trạng thái đồng bộ và lưu thông tin lịch sử đồng bộ.
Luồng sự kiện thay thế:
	Nếu mất kết nối, dữ liệu chưa đồng bộ được lưu lại tại chi nhánh để gửi lại sau.
	Nếu dữ liệu bị trùng lặp, hệ thống kiểm tra và tránh ghi nhận giao dịch nhiều lần.
	Nếu dữ liệu không hợp lệ, hệ thống ghi nhận lỗi để kiểm tra và xử lý.

e. Use Case dự báo nhu cầu và khuyến nghị điều chuyển
Thuộc tính	Mô tả
Tên Use Case	Dự báo nhu cầu
Tác nhân chính	Ban quản lý doanh nghiệp
Tác nhân phối hợp	Nhân viên điều phối
Mục đích	Phân tích dữ liệu lịch sử để dự báo nhu cầu hàng hóa và hỗ trợ đề xuất điều chuyển giữa các chi nhánh.
Điều kiện tiên quyết	Dữ liệu nhập, xuất và tồn kho đã được thu thập; dữ liệu phục vụ phân tích đã được xử lý.
Điều kiện hậu quyết	Kết quả dự báo và khuyến nghị điều chuyển được tạo ra, lưu trữ và hiển thị trên hệ thống.
Luồng sự kiện chính:
	Hệ thống thu thập dữ liệu lịch sử nhập, xuất và tồn kho từ các chi nhánh.
	Dữ liệu được đưa qua các bước xử lý và chuẩn hóa.
	Dữ liệu sau xử lý được tổng hợp vào kho dữ liệu.
	Hệ thống sử dụng dữ liệu lịch sử để phân tích xu hướng tiêu thụ hàng hóa.
	Mô hình học máy thực hiện dự báo nhu cầu của từng sản phẩm tại các chi nhánh.
	Hệ thống so sánh nhu cầu dự báo với lượng tồn kho khả dụng.
	Hệ thống xác định các chi nhánh có nguy cơ thiếu hụt hoặc dư thừa hàng hóa.
	Hệ thống đưa ra khuyến nghị điều chuyển hàng hóa giữa các chi nhánh.
	Nhân viên điều phối xem xét kết quả và quyết định tạo yêu cầu điều chuyển.
	Ban quản lý doanh nghiệp theo dõi báo cáo và kết quả phân tích trên hệ thống.
Luồng sự kiện thay thế:
	Nếu dữ liệu đầu vào không đầy đủ hoặc không hợp lệ, hệ thống thông báo và không thực hiện dự báo cho dữ liệu đó.
	Nếu mô hình không tạo được kết quả dự báo, hệ thống ghi nhận lỗi để kiểm tra.
	Nếu không phát hiện nhu cầu điều chuyển, hệ thống hiển thị thông báo chưa có khuyến nghị phù hợp.
	Khuyến nghị của hệ thống chỉ mang tính chất hỗ trợ ra quyết định, không tự động thực hiện điều chuyển khi chưa có xác nhận của người có thẩm quyền.
Nhận xét: Các Use Case trên thể hiện những nghiệp vụ cốt lõi của hệ thống, từ quản lý nhập – xuất, kiểm soát tồn kho đến điều chuyển liên chi nhánh và phân tích dự báo. Trong đó, nghiệp vụ điều chuyển và dự báo nhu cầu là hai chức năng có vai trò quan trọng trong việc kết nối hoạt động quản lý kho tại các chi nhánh với hệ thống điều phối tập trung Central.
2.5. Thiết kế kiến trúc hệ thống phân tán
2.5.1. Kiến trúc tổng thể
Hệ thống được thiết kế theo mô hình phân tán, bao gồm ba chi nhánh kho hàng tại Hà Nội, Đà Nẵng và TP. Hồ Chí Minh. Mỗi chi nhánh có một cơ sở dữ liệu PostgreSQL riêng để quản lý các hoạt động nhập kho, xuất kho và tồn kho tại địa phương. Bên cạnh đó, hệ thống sử dụng một cơ sở dữ liệu trung tâm để tiếp nhận, lưu trữ thông tin từ các chi nhánh, quản lý dữ liệu toàn hệ thống và theo dõi các giao dịch điều chuyển hàng hóa giữa các kho.
Các chi nhánh có vai trò tương đương nhau, không phân chia thành chi nhánh chính và chi nhánh phụ. Mỗi chi nhánh đều có thể thực hiện các nghiệp vụ quản lý kho, đồng thời có thể đóng vai trò là kho gửi hoặc kho nhận trong quá trình điều chuyển hàng hóa.
Hệ thống sử dụng Apache Kafka làm nền tảng trung gian trao đổi dữ liệu giữa các thành phần. Cơ chế Outbox Pattern hỗ trợ ghi nhận sự kiện phát sinh cùng với giao dịch nghiệp vụ tại cơ sở dữ liệu, sau đó sự kiện được chuyển đến Kafka để các thành phần liên quan tiếp nhận và xử lý. Đối với các giao dịch điều chuyển hàng hóa liên quan đến nhiều cơ sở dữ liệu, hệ thống sử dụng Saga để theo dõi trạng thái giao dịch và xử lý các tình huống phát sinh lỗi.
Về tổng thể, kiến trúc hệ thống gồm các thành phần chính:
	Các chi nhánh kho hàng: Thực hiện nghiệp vụ quản lý kho và lưu trữ dữ liệu tại từng địa phương.
	Cơ sở dữ liệu trung tâm: Tiếp nhận và quản lý dữ liệu tổng hợp từ các chi nhánh, đồng thời theo dõi hoạt động điều chuyển hàng hóa.
	Apache Kafka: Trung gian truyền tải các sự kiện và thông tin giữa các thành phần.
	Backend: Xử lý nghiệp vụ, kiểm tra dữ liệu, phân quyền và kết nối với các cơ sở dữ liệu.
	Frontend: Cung cấp giao diện để người dùng thực hiện và theo dõi các nghiệp vụ của hệ thống.
2.5.2. Các thành phần tại mỗi chi nhánh
Mỗi chi nhánh Hà Nội, Đà Nẵng và TP. Hồ Chí Minh được triển khai với các thành phần có chức năng tương đương nhau. Việc phân tách cơ sở dữ liệu theo từng chi nhánh giúp các hoạt động quản lý kho tại địa phương được thực hiện độc lập, hạn chế sự phụ thuộc trực tiếp giữa các cơ sở dữ liệu.
Các thành phần chính tại mỗi chi nhánh bao gồm:
Cơ sở dữ liệu PostgreSQL
Mỗi chi nhánh sử dụng một cơ sở dữ liệu PostgreSQL riêng để lưu trữ thông tin phục vụ hoạt động quản lý kho, bao gồm:
	Thông tin sản phẩm và danh mục sản phẩm.
	Thông tin nhập kho và xuất kho.
	Thông tin tồn kho tại chi nhánh.
	Thông tin người dùng và các hoạt động nghiệp vụ liên quan.
	Thông tin giao dịch và sự kiện cần đồng bộ.
Việc sử dụng các cơ sở dữ liệu độc lập giúp mỗi chi nhánh có thể quản lý dữ liệu của mình mà không cần truy cập trực tiếp vào cơ sở dữ liệu của chi nhánh khác.
Cơ chế Outbox
Outbox Pattern được sử dụng để ghi nhận các sự kiện cần đồng bộ sau khi phát sinh nghiệp vụ. Thay vì ghi dữ liệu nghiệp vụ và gửi sự kiện đến Kafka như hai thao tác độc lập, hệ thống ghi nhận sự kiện vào bảng Outbox trong cùng giao dịch cơ sở dữ liệu với nghiệp vụ tương ứng.
Sau đó, thành phần xử lý Outbox sẽ lấy các sự kiện đã được ghi nhận và chuyển đến Kafka. Cách tiếp cận này giúp hạn chế tình trạng dữ liệu nghiệp vụ đã được cập nhật nhưng sự kiện chưa được gửi đi do lỗi kết nối hoặc sự cố hệ thống.
Thành phần trao đổi dữ liệu
Các sự kiện phát sinh tại chi nhánh được gửi đến Kafka thông qua Producer. Những thành phần Consumer sẽ tiếp nhận sự kiện từ các Topic tương ứng để thực hiện xử lý và cập nhật dữ liệu vào hệ thống đích theo quy tắc nghiệp vụ.
2.5.3. Máy chủ cơ sở dữ liệu trung tâm
Cơ sở dữ liệu trung tâm sử dụng PostgreSQL, đóng vai trò quản lý thông tin ở phạm vi toàn hệ thống. Đây là nơi tiếp nhận dữ liệu được đồng bộ từ các chi nhánh, hỗ trợ theo dõi tình trạng hoạt động của từng kho và quản lý các giao dịch điều chuyển hàng hóa liên chi nhánh.
Các chức năng chính của cơ sở dữ liệu trung tâm bao gồm:
	Lưu trữ thông tin được đồng bộ từ các cơ sở dữ liệu chi nhánh.
	Quản lý thông tin các chi nhánh và dữ liệu phục vụ hoạt động theo dõi toàn hệ thống.
	Lưu trữ thông tin đề xuất điều chuyển hàng hóa giữa các kho.
	Theo dõi trạng thái các giao dịch điều chuyển thông qua các bảng quản lý Saga.
	Ghi nhận thông tin sai lệch và các trường hợp giao dịch cần xử lý bổ sung.
	Cung cấp dữ liệu cho Backend phục vụ việc thống kê và giám sát hoạt động toàn hệ thống.
Cơ sở dữ liệu trung tâm và cơ sở dữ liệu chi nhánh được triển khai độc lập. Hệ thống không thiết lập khóa ngoại trực tiếp giữa các cơ sở dữ liệu khác nhau mà sử dụng mã định danh và cơ chế trao đổi dữ liệu để liên kết thông tin.
Đối với các giao dịch điều chuyển, cơ sở dữ liệu trung tâm lưu trữ thông tin theo dõi quá trình xử lý. Saga được sử dụng để quản lý các bước thực hiện giao dịch và ghi nhận trạng thái khi xảy ra lỗi, từ đó hỗ trợ triển khai các thao tác bù trừ phù hợp.
2.5.4. Backend và Frontend
Backend
Backend được xây dựng bằng Node.js kết hợp với Express, đóng vai trò xử lý nghiệp vụ và điều phối hoạt động giữa giao diện người dùng, cơ sở dữ liệu và các thành phần phân tán.
Các nhiệm vụ chính của Backend bao gồm:
	Tiếp nhận và xử lý yêu cầu từ Frontend thông qua các API.
	Kiểm tra thông tin đăng nhập và phân quyền người dùng.
	Xử lý nghiệp vụ nhập kho, xuất kho, kiểm tra tồn kho và điều chuyển hàng hóa.
	Kết nối và truy vấn dữ liệu tại các cơ sở dữ liệu phù hợp.
	Tiếp nhận, xử lý và theo dõi các sự kiện đồng bộ thông qua Kafka.
	Quản lý trạng thái các giao dịch điều chuyển bằng cơ chế Saga.
	Cung cấp dữ liệu thống kê và thông tin hoạt động cho giao diện người dùng.
Backend là thành phần trung gian giúp người dùng thao tác với hệ thống mà không cần truy cập trực tiếp vào các cơ sở dữ liệu.
Frontend
Frontend được xây dựng bằng React, cung cấp giao diện trực quan để người dùng thực hiện các chức năng quản lý kho.
Các chức năng chính bao gồm:
	Đăng nhập và sử dụng các chức năng theo quyền được cấp.
	Quản lý thông tin sản phẩm và danh mục sản phẩm.
	Thực hiện các nghiệp vụ nhập kho và xuất kho.
	Theo dõi số lượng tồn kho tại từng chi nhánh.
	Theo dõi thông tin và trạng thái điều chuyển hàng hóa.
	Xem thông tin thống kê, phân tích và dự báo nhu cầu hàng hóa.
	Theo dõi tình trạng đồng bộ dữ liệu và các giao dịch liên quan theo quyền được cấp.
Frontend gửi yêu cầu đến Backend thông qua API và hiển thị kết quả xử lý trả về. Việc tách biệt Frontend và Backend giúp hệ thống dễ bảo trì, mở rộng và phát triển thêm các chức năng trong tương lai.
2.5.5. Luồng trao đổi dữ liệu giữa các thành phần
Quá trình trao đổi dữ liệu trong hệ thống được thực hiện thông qua Backend, các cơ sở dữ liệu PostgreSQL và Apache Kafka. Luồng trao đổi dữ liệu chính được mô tả như sau:
Bước 1: Phát sinh nghiệp vụ tại chi nhánh
Người dùng thực hiện các nghiệp vụ như nhập kho, xuất kho hoặc cập nhật thông tin tồn kho thông qua giao diện Frontend. Yêu cầu được gửi đến Backend để kiểm tra quyền truy cập, xác thực dữ liệu và xử lý nghiệp vụ tương ứng.
Bước 2: Ghi nhận dữ liệu tại cơ sở dữ liệu chi nhánh
Sau khi nghiệp vụ được kiểm tra hợp lệ, Backend thực hiện cập nhật dữ liệu vào cơ sở dữ liệu PostgreSQL của chi nhánh. Nếu nghiệp vụ phát sinh sự kiện cần đồng bộ, thông tin sự kiện cũng được ghi nhận vào bảng Outbox trong cùng giao dịch cơ sở dữ liệu.
Bước 3: Chuyển sự kiện đến Kafka
Thành phần xử lý Outbox đọc các sự kiện chưa được gửi và chuyển chúng đến Kafka thông qua Producer. Các sự kiện được phân phối vào những Topic phù hợp để phục vụ quá trình trao đổi dữ liệu.
Bước 4: Tiếp nhận và xử lý sự kiện
Các Consumer đăng ký nhận sự kiện từ Kafka, thực hiện kiểm tra và xử lý nội dung sự kiện. Sau khi xử lý hợp lệ, dữ liệu được cập nhật vào cơ sở dữ liệu đích theo quy tắc đồng bộ của hệ thống.
Bước 5: Cập nhật dữ liệu tại cơ sở dữ liệu trung tâm
Cơ sở dữ liệu trung tâm tiếp nhận và lưu trữ thông tin được đồng bộ từ các chi nhánh. Backend có thể truy vấn dữ liệu này để cung cấp thông tin tổng hợp về tình trạng tồn kho và hoạt động của toàn hệ thống.
Bước 6: Xử lý giao dịch điều chuyển giữa các chi nhánh
Khi phát sinh yêu cầu điều chuyển hàng hóa, hệ thống ghi nhận thông tin giao dịch và theo dõi quá trình xử lý thông qua Saga. Các bước thực hiện tại kho gửi và kho nhận được cập nhật trạng thái tương ứng. Nếu xảy ra lỗi trong quá trình thực hiện, Saga hỗ trợ xác định trạng thái giao dịch và kích hoạt các thao tác bù trừ phù hợp.
Bước 7: Hiển thị kết quả trên giao diện
Backend trả về kết quả xử lý cho Frontend. Người dùng có thể theo dõi thông tin tồn kho, trạng thái đồng bộ và tình trạng điều chuyển hàng hóa theo quyền được cấp.
Như vậy, kiến trúc hệ thống cho phép các chi nhánh quản lý dữ liệu độc lập nhưng vẫn có khả năng trao đổi thông tin thông qua nền tảng trung gian Kafka. Cơ sở dữ liệu trung tâm hỗ trợ quản lý dữ liệu toàn hệ thống, trong khi Outbox Pattern và Saga góp phần nâng cao độ tin cậy trong quá trình đồng bộ dữ liệu và xử lý giao dịch phân tán.
 
Hình 2.14. Sơ đồ kiến trúc tổng thể hệ thống quản lý kho hàng phân tán.
2.6. Thiết kế cơ sở dữ liệu
Hệ thống quản lý kho hàng nhiều chi nhánh sử dụng mô hình cơ sở dữ liệu phân tán, trong đó dữ liệu được lưu trữ tại ba cơ sở dữ liệu PostgreSQL độc lập tương ứng với các chi nhánh Hà Nội, Đà Nẵng và TP. Hồ Chí Minh. Bên cạnh đó, hệ thống triển khai một cơ sở dữ liệu trung tâm để tiếp nhận dữ liệu từ các chi nhánh, quản lý thông tin điều chuyển hàng hóa và theo dõi các giao dịch phân tán.
Việc phân chia cơ sở dữ liệu giúp mỗi chi nhánh chủ động quản lý hoạt động nhập, xuất và tồn kho của mình, đồng thời vẫn đảm bảo khả năng trao đổi dữ liệu với các chi nhánh khác thông qua cơ chế đồng bộ.
2.6.1. Thiết kế cơ sở dữ liệu tại các chi nhánh
Hệ thống triển khai ba cơ sở dữ liệu PostgreSQL riêng biệt cho các chi nhánh Hà Nội, Đà Nẵng và TP. Hồ Chí Minh. Các cơ sở dữ liệu này có cấu trúc và chức năng tương đương nhau, phục vụ việc quản lý hoạt động kho hàng tại từng địa phương.
Cụ thể:
	Cơ sở dữ liệu Hà Nội: Lưu trữ thông tin sản phẩm, người dùng, nhập kho, xuất kho, tồn kho và các nghiệp vụ phát sinh tại chi nhánh Hà Nội.
	Cơ sở dữ liệu Đà Nẵng: Quản lý dữ liệu và hoạt động nhập, xuất, tồn kho tại chi nhánh Đà Nẵng.
	Cơ sở dữ liệu TP. Hồ Chí Minh: Lưu trữ dữ liệu phục vụ hoạt động quản lý kho tại chi nhánh TP. Hồ Chí Minh.
Ba cơ sở dữ liệu được triển khai độc lập nhưng sử dụng cấu trúc dữ liệu thống nhất. Điều này giúp hệ thống dễ dàng trao đổi và xử lý dữ liệu giữa các chi nhánh.
Các nhóm bảng dữ liệu chính
Cơ sở dữ liệu tại mỗi chi nhánh được tổ chức thành các nhóm bảng phục vụ những nghiệp vụ sau:
Nhóm dữ liệu	Chức năng
Danh mục sản phẩm	Lưu trữ thông tin sản phẩm và nhóm sản phẩm
Người dùng và kho	Quản lý tài khoản, vai trò và thông tin kho
Nhà cung cấp, khách hàng	Lưu trữ thông tin đối tác liên quan đến hoạt động nhập, xuất
Phiếu nhập	Ghi nhận thông tin các lần nhập hàng
Chi tiết phiếu nhập	Lưu danh sách sản phẩm, số lượng và đơn giá nhập
Phiếu xuất	Ghi nhận thông tin các lần xuất hàng
Chi tiết phiếu xuất	Lưu danh sách sản phẩm, số lượng và đơn giá xuất
Tồn kho	Theo dõi số lượng tồn của từng sản phẩm tại kho
Điều chuyển	Quản lý thông tin phiếu điều chuyển và các sản phẩm được điều chuyển
Lịch sử tồn kho	Ghi nhận các biến động số lượng hàng hóa
Các mối quan hệ giữa các bảng
Các bảng trong cơ sở dữ liệu chi nhánh được liên kết thông qua khóa chính (Primary Key) và khóa ngoại (Foreign Key).
	Bảng NHOM_SAN_PHAM có quan hệ một - nhiều với bảng SAN_PHAM. Một nhóm sản phẩm có thể chứa nhiều sản phẩm.
	Bảng KHO có quan hệ một - nhiều với bảng NGUOI_DUNG. Một kho có thể có nhiều tài khoản người dùng được phân công quản lý.
	Bảng NHA_CUNG_CAP có quan hệ một - nhiều với bảng PHIEU_NHAP. Một nhà cung cấp có thể xuất hiện trong nhiều phiếu nhập.
	Bảng PHIEU_NHAP có quan hệ một - nhiều với bảng CT_PHIEU_NHAP. Mỗi phiếu nhập có thể bao gồm nhiều sản phẩm.
	Bảng KHACH_HANG có quan hệ một - nhiều với bảng PHIEU_XUAT. Một khách hàng có thể phát sinh nhiều phiếu xuất.
	Bảng PHIEU_XUAT có quan hệ một - nhiều với bảng CT_PHIEU_XUAT. Mỗi phiếu xuất có thể chứa nhiều sản phẩm.
	Bảng KHO, SAN_PHAM và TON_KHO được liên kết để quản lý số lượng từng sản phẩm tại từng kho.
	Bảng PHIEU_DIEU_CHUYEN liên kết với bảng KHO thông qua hai vai trò là kho xuất và kho nhận.
	Bảng PHIEU_DIEU_CHUYEN có quan hệ một - nhiều với bảng CT_DIEU_CHUYEN, lưu thông tin các sản phẩm được điều chuyển.
	Bảng LICH_SU_TON_KHO liên kết với kho và sản phẩm để ghi nhận lịch sử thay đổi số lượng hàng hóa.
Đối với bảng TON_KHO, hệ thống sử dụng khóa chính ghép gồm ma_kho và ma_sp, nhằm đảm bảo mỗi sản phẩm tại một kho chỉ có một bản ghi tồn kho tương ứng.
Tổ chức dữ liệu giữa các chi nhánh
Mặc dù ba chi nhánh có cấu trúc cơ sở dữ liệu tương đương nhau, dữ liệu nghiệp vụ vẫn được quản lý độc lập tại từng địa phương. Khi phát sinh nghiệp vụ cần đồng bộ, hệ thống sử dụng cơ chế Outbox Pattern để ghi nhận sự kiện và Apache Kafka để truyền tải thông tin đến các thành phần liên quan.
Các cơ sở dữ liệu chi nhánh không thiết lập khóa ngoại trực tiếp với nhau. Việc liên kết thông tin giữa các chi nhánh được thực hiện thông qua mã định danh và cơ chế trao đổi dữ liệu.
2.6.2. Thiết kế cơ sở dữ liệu trung tâm
Cơ sở dữ liệu trung tâm sử dụng PostgreSQL, có nhiệm vụ tiếp nhận và quản lý thông tin từ các chi nhánh, đồng thời hỗ trợ quản lý các hoạt động điều chuyển hàng hóa giữa các kho.
Khác với cơ sở dữ liệu tại chi nhánh tập trung vào các nghiệp vụ nhập, xuất và tồn kho tại địa phương, cơ sở dữ liệu trung tâm tập trung vào việc quản lý thông tin toàn hệ thống, theo dõi giao dịch điều chuyển và giám sát quá trình xử lý các giao dịch phân tán.
Cơ sở dữ liệu trung tâm được tổ chức thành các nhóm bảng chính sau:
a. Nhóm bảng quản lý dữ liệu toàn hệ thống
Nhóm bảng này lưu trữ thông tin phục vụ việc theo dõi hoạt động của các chi nhánh và quản lý dữ liệu được đồng bộ từ các cơ sở dữ liệu địa phương.
Các dữ liệu có thể bao gồm:
	Thông tin định danh các chi nhánh.
	Thông tin sản phẩm phục vụ đối chiếu giữa các kho.
	Thông tin tồn kho được đồng bộ từ các chi nhánh.
	Thông tin nghiệp vụ cần thiết để theo dõi hoạt động toàn hệ thống.
Nhóm dữ liệu này giúp Backend có thể truy vấn thông tin tổng hợp và hỗ trợ người quản lý theo dõi tình hình hàng hóa tại nhiều chi nhánh.
b. Nhóm bảng quản lý điều chuyển hàng hóa
Nhóm bảng điều chuyển được sử dụng để lưu trữ và quản lý các yêu cầu điều chuyển hàng hóa giữa các chi nhánh.
Một số bảng và đối tượng dữ liệu quan trọng gồm:
Bảng	Chức năng
transfer_recommendation	Lưu trữ các đề xuất điều chuyển hàng hóa
vwh_transfer	Cung cấp dữ liệu phục vụ theo dõi thông tin điều chuyển
Các bảng giao dịch điều chuyển liên quan	Ghi nhận thông tin và trạng thái xử lý điều chuyển
Quá trình điều chuyển có thể phát sinh giữa bất kỳ hai chi nhánh nào. Một chi nhánh có thể đóng vai trò kho gửi trong giao dịch này và đóng vai trò kho nhận trong giao dịch khác.
c. Nhóm bảng theo dõi giao dịch Saga
Saga được sử dụng để quản lý quá trình thực hiện các giao dịch điều chuyển có liên quan đến nhiều cơ sở dữ liệu độc lập.
Các bảng quan trọng gồm:
Bảng	Chức năng
saga_transaction	Lưu thông tin giao dịch Saga và trạng thái xử lý
saga_monitoring	Theo dõi quá trình thực hiện và tình trạng giao dịch
Thông qua các bảng này, hệ thống có thể xác định giao dịch đang ở bước nào, đã hoàn thành hay đang gặp lỗi. Một số trạng thái được sử dụng trong quá trình điều chuyển gồm:
	WAITING_SOURCE_CONFIRMATION: Chờ xác nhận từ kho gửi.
	TRANSFER_OUT: Hàng hóa đã được xuất khỏi kho gửi.
	IN_TRANSIT: Hàng hóa đang trong quá trình vận chuyển.
	RECEIVED_WITH_DISCREPANCY: Kho nhận đã tiếp nhận nhưng phát hiện sai lệch.
	COMPENSATION_REQUIRED: Giao dịch cần thực hiện xử lý bù trừ.
d. Nhóm bảng giám sát và ghi nhận lỗi
Nhóm bảng này hỗ trợ theo dõi những trường hợp phát sinh sai lệch trong quá trình điều chuyển và xử lý giao dịch phân tán.
Bảng transfer_discrepancy được sử dụng để ghi nhận các trường hợp sai lệch liên quan đến giao dịch điều chuyển, chẳng hạn như số lượng hàng thực tế nhận được không khớp với số lượng đã xuất đi.
Thông tin sai lệch giúp người quản lý và nhân viên điều phối xác định nguyên nhân, kiểm tra quá trình vận chuyển và đưa ra phương án xử lý phù hợp.
Nhìn chung, cơ sở dữ liệu trung tâm đóng vai trò quan trọng trong việc quản lý dữ liệu toàn hệ thống, hỗ trợ điều phối hàng hóa và giám sát các giao dịch giữa những cơ sở dữ liệu độc lập.
2.6.3. Sơ đồ ERD
Để mô tả cấu trúc dữ liệu và mối quan hệ giữa các bảng, hệ thống sử dụng sơ đồ ERD (Entity Relationship Diagram). Do hệ thống được thiết kế theo mô hình cơ sở dữ liệu phân tán, sơ đồ ERD được chia thành hai phần riêng biệt: ERD cơ sở dữ liệu chi nhánh và ERD cơ sở dữ liệu trung tâm.
a. ERD cơ sở dữ liệu chi nhánh
Sơ đồ ERD cơ sở dữ liệu chi nhánh mô tả các thực thể phục vụ hoạt động quản lý kho tại từng địa phương, bao gồm sản phẩm, nhóm sản phẩm, kho, người dùng, nhà cung cấp, khách hàng, phiếu nhập, phiếu xuất, tồn kho, điều chuyển và lịch sử tồn kho.
Ba chi nhánh Hà Nội, Đà Nẵng và TP. Hồ Chí Minh sử dụng cấu trúc cơ sở dữ liệu tương đương nhau. Vì vậy, có thể sử dụng một sơ đồ ERD đại diện cho cấu trúc dữ liệu chung của các chi nhánh.
 
Hình 2.15. Sơ đồ ERD tại các kho chi nhánh
b. ERD cơ sở dữ liệu trung tâm
Sơ đồ ERD cơ sở dữ liệu trung tâm mô tả các bảng phục vụ quản lý thông tin toàn hệ thống, điều chuyển hàng hóa, theo dõi giao dịch Saga và ghi nhận sai lệch.
Các thực thể quan trọng bao gồm:
	transfer_recommendation: Quản lý đề xuất điều chuyển.
	saga_transaction: Quản lý thông tin giao dịch Saga.
	saga_monitoring: Theo dõi trạng thái và quá trình thực hiện giao dịch.
	vwh_transfer: Phục vụ truy vấn thông tin điều chuyển.
	transfer_discrepancy: Ghi nhận các trường hợp sai lệch trong quá trình điều chuyển.
 
Hình 2.16. Sơ đồ ERD cơ sở dữ liệu trung tâm.
c. Nhận xét về thiết kế cơ sở dữ liệu
Việc tách cơ sở dữ liệu thành các thành phần độc lập giúp hệ thống đáp ứng yêu cầu quản lý kho tại nhiều địa điểm. Mỗi chi nhánh có thể thực hiện nghiệp vụ riêng mà không cần truy cập trực tiếp vào cơ sở dữ liệu của chi nhánh khác.
Cơ sở dữ liệu trung tâm hỗ trợ quản lý thông tin toàn hệ thống và theo dõi các giao dịch điều chuyển. Việc sử dụng Kafka, Outbox Pattern và Saga giúp các thành phần trao đổi dữ liệu và phối hợp xử lý giao dịch phân tán.
Thiết kế này giúp giảm sự phụ thuộc trực tiếp giữa các chi nhánh, đồng thời tạo điều kiện mở rộng hệ thống khi cần bổ sung thêm kho hàng trong tương lai.
2.7. Thiết kế cơ chế đồng bộ dữ liệu
Hệ thống được xây dựng theo mô hình quản lý kho phân tán, trong đó mỗi chi nhánh Hà Nội, Đà Nẵng và TP. Hồ Chí Minh sử dụng một cơ sở dữ liệu PostgreSQL riêng. Cơ sở dữ liệu trung tâm có nhiệm vụ tiếp nhận, tổng hợp và quản lý dữ liệu từ các chi nhánh. Do đó, hệ thống cần có cơ chế đồng bộ dữ liệu giữa các cơ sở dữ liệu nhằm đảm bảo thông tin tại trung tâm được cập nhật, phục vụ cho việc giám sát hoạt động và phân tích dữ liệu toàn hệ thống.
2.7.1. Luồng dữ liệu từ chi nhánh về trung tâm
Khi phát sinh các nghiệp vụ như nhập hàng, xuất hàng, thay đổi tồn kho hoặc điều chuyển hàng hóa, dữ liệu được ghi nhận tại cơ sở dữ liệu của chi nhánh thực hiện nghiệp vụ. Sau đó, hệ thống tạo sự kiện tương ứng và gửi về trung tâm thông qua Kafka.
Luồng đồng bộ dữ liệu được thực hiện theo các bước sau:
	Phát sinh nghiệp vụ tại chi nhánh: Nhân viên thực hiện nghiệp vụ nhập hàng, xuất hàng hoặc điều chuyển. Dữ liệu được lưu vào cơ sở dữ liệu PostgreSQL của chi nhánh.
	Ghi nhận sự kiện: Hệ thống ghi nhận thông tin sự kiện vào Outbox cùng với giao dịch nghiệp vụ nhằm hạn chế tình trạng dữ liệu đã được lưu nhưng sự kiện đồng bộ không được ghi nhận.
	Gửi sự kiện: Thành phần Producer đọc các sự kiện trong Outbox và gửi thông điệp lên Kafka Topic tương ứng.
	Tiếp nhận sự kiện: Consumer tại trung tâm lắng nghe các Topic và nhận thông điệp được gửi từ các chi nhánh.
	Kiểm tra và xử lý dữ liệu: Hệ thống kiểm tra thông tin sự kiện, xác định dữ liệu hợp lệ và kiểm tra sự kiện đã được xử lý trước đó hay chưa.
	Cập nhật dữ liệu trung tâm: Nếu dữ liệu hợp lệ và chưa được xử lý, hệ thống thực hiện cập nhật các bảng tương ứng trong cơ sở dữ liệu trung tâm.
	Ghi nhận kết quả: Hệ thống lưu trạng thái xử lý sự kiện và thông tin đồng bộ để phục vụ việc theo dõi, kiểm tra và xử lý lỗi.
Sơ đồ luồng đồng bộ dữ liệu:
 
Hình 2.17. Sơ đồ luồng đồng bộ dữ liệu từ các chi nhánh về trung tâm.
2.7.2. Phương thức gửi và tiếp nhận dữ liệu
Hệ thống sử dụng Apache Kafka làm nền tảng trao đổi dữ liệu giữa các chi nhánh và cơ sở dữ liệu trung tâm. Cơ chế truyền nhận dữ liệu được thực hiện thông qua hai thành phần chính là Producer và Consumer.
	Producer: Có nhiệm vụ lấy các sự kiện đã được ghi nhận trong Outbox tại chi nhánh và gửi thông điệp lên Kafka Topic.
	Kafka Topic: Là nơi lưu trữ và phân phối các thông điệp sự kiện, giúp tách biệt quá trình gửi dữ liệu và tiếp nhận dữ liệu.
	Consumer: Có nhiệm vụ lắng nghe các Topic, nhận thông điệp từ Kafka và chuyển dữ liệu đến bộ phận xử lý tại trung tâm.
	Outbox Pattern: Đảm bảo thông tin nghiệp vụ và sự kiện cần đồng bộ được ghi nhận trong cùng một giao dịch tại cơ sở dữ liệu chi nhánh. Nhờ đó, hạn chế trường hợp nghiệp vụ đã được lưu nhưng sự kiện chưa được tạo.
Thông điệp gửi qua Kafka chứa các thông tin cần thiết để xác định nguồn phát sinh và nội dung nghiệp vụ, chẳng hạn như mã sự kiện, mã chi nhánh, loại sự kiện và dữ liệu nghiệp vụ tương ứng.
2.7.3. Kiểm tra và xử lý dữ liệu trùng lặp
Trong hệ thống phân tán, một sự kiện có thể được gửi lại khi xảy ra lỗi kết nối hoặc khi Producer thực hiện gửi lại thông điệp. Nếu không có cơ chế kiểm tra, cùng một sự kiện có thể được xử lý nhiều lần và gây sai lệch dữ liệu tại trung tâm.
Để hạn chế vấn đề này, hệ thống sử dụng bảng processed_event tại cơ sở dữ liệu trung tâm để lưu lại các sự kiện đã được tiếp nhận và xử lý.
Bảng processed_event có các trường thông tin chính:
Trường	Mô tả
event_id	Mã định danh duy nhất của sự kiện
source_node	Chi nhánh phát sinh sự kiện
event_type	Loại sự kiện
processed_at	Thời điểm xử lý
status	Trạng thái xử lý: SUCCESS hoặc FAILED
error_message	Nội dung lỗi nếu xử lý thất bại
Quy trình kiểm tra trùng lặp được thực hiện như sau:
	Consumer nhận thông điệp từ Kafka.
	Hệ thống lấy event_id trong thông điệp.
	Kiểm tra event_id đã tồn tại trong bảng processed_event hay chưa.
	Nếu sự kiện đã được xử lý thành công, hệ thống không thực hiện lại nghiệp vụ.
	Nếu sự kiện chưa được xử lý, hệ thống tiến hành xử lý dữ liệu và ghi nhận kết quả vào bảng processed_event.
Trường event_id được thiết lập làm khóa chính, giúp đảm bảo một mã sự kiện không thể được ghi nhận thành nhiều bản ghi trong bảng theo thiết kế cơ sở dữ liệu.
2.7.4. Ghi nhận trạng thái đồng bộ
Để theo dõi hoạt động trao đổi dữ liệu giữa các chi nhánh và trung tâm, hệ thống sử dụng hai bảng chính là node_status và sync_log.
Bảng node_status:
Lưu trữ trạng thái hoạt động của các nút trong hệ thống, bao gồm:
	node_name: Tên nút trong hệ thống.
	ma_kho: Mã kho tương ứng.
	host, port: Thông tin kết nối.
	status: Trạng thái hoạt động của nút.
	last_check: Thời điểm kiểm tra gần nhất.
	last_sync: Thời điểm đồng bộ gần nhất.
	error_message: Nội dung lỗi nếu có.
Bảng sync_log:
Lưu lại lịch sử các lần đồng bộ dữ liệu, bao gồm:
	node_name: Nút thực hiện đồng bộ.
	sync_type: Loại đồng bộ.
	started_at, finished_at: Thời điểm bắt đầu và kết thúc.
	records_processed: Tổng số bản ghi được xử lý.
	records_success: Số bản ghi xử lý thành công.
	records_failed: Số bản ghi xử lý thất bại.
	status: Trạng thái của lần đồng bộ.
	error_message: Nội dung lỗi phát sinh.
Thông qua hai bảng này, quản trị viên có thể theo dõi trạng thái kết nối của từng chi nhánh, thời điểm đồng bộ gần nhất, số lượng dữ liệu đã xử lý và các lỗi phát sinh trong quá trình đồng bộ.
2.7.5. Xử lý khi xảy ra lỗi kết nối
Trong môi trường phân tán, kết nối giữa chi nhánh và trung tâm có thể bị gián đoạn do sự cố mạng, máy chủ hoặc dịch vụ Kafka. Hệ thống cần có cơ chế hạn chế mất dữ liệu và cho phép tiếp tục đồng bộ khi kết nối được khôi phục.
Quy trình xử lý lỗi được thiết kế như sau:
	Phát hiện lỗi: Khi không thể gửi hoặc tiếp nhận thông điệp, hệ thống ghi nhận thông tin lỗi.
	Lưu giữ sự kiện: Các sự kiện chưa gửi thành công vẫn được giữ lại trong Outbox tại chi nhánh, không bị xóa chỉ vì lần gửi thất bại.
	Ghi nhận trạng thái: Thông tin lỗi được cập nhật vào các bảng theo dõi như node_status và sync_log khi có thể ghi nhận tại trung tâm.
	Thử gửi lại: Khi kết nối được khôi phục, Producer tiếp tục gửi các sự kiện chưa được gửi thành công.
	Kiểm tra trước khi cập nhật: Consumer tiếp tục kiểm tra event_id để tránh xử lý trùng lặp đối với những sự kiện đã được xử lý trước đó.
	Cập nhật kết quả: Sau khi đồng bộ thành công, hệ thống cập nhật trạng thái và thời điểm đồng bộ tương ứng.
Cơ chế này giúp hệ thống hạn chế mất dữ liệu khi xảy ra sự cố kết nối, đồng thời hỗ trợ quá trình đồng bộ tiếp tục sau khi dịch vụ hoạt động trở lại.
Kết luận: Cơ chế đồng bộ dữ liệu sử dụng Kafka kết hợp Outbox Pattern và bảng processed_event giúp tổ chức quá trình trao đổi dữ liệu giữa các chi nhánh và trung tâm. Bên cạnh đó, các bảng node_status và sync_log hỗ trợ giám sát hoạt động đồng bộ, phát hiện lỗi và theo dõi kết quả xử lý. Nhờ vậy, hệ thống có thể duy trì dữ liệu tập trung và hạn chế tình trạng mất hoặc xử lý trùng lặp sự kiện trong môi trường phân tán.
2.8. Thiết kế cơ chế xử lý giao dịch Saga
Trong hệ thống quản lý kho nhiều chi nhánh, nghiệp vụ điều chuyển hàng hóa liên quan đến nhiều cơ sở dữ liệu độc lập. Ví dụ, khi kho Hà Nội chuyển hàng đến kho Đà Nẵng, hệ thống cần thực hiện các thao tác tại kho xuất, cập nhật trạng thái vận chuyển và ghi nhận hàng hóa tại kho nhận.
Do các chi nhánh sử dụng các cơ sở dữ liệu PostgreSQL riêng biệt nên không thể sử dụng một giao dịch ACID duy nhất để đảm bảo toàn bộ quá trình điều chuyển. Vì vậy, hệ thống sử dụng Saga Pattern để quản lý giao dịch phân tán. Saga chia một giao dịch lớn thành nhiều giao dịch cục bộ, mỗi giao dịch thực hiện tại một thành phần của hệ thống. Khi xảy ra lỗi, hệ thống có thể thực hiện các thao tác bù trừ phù hợp để xử lý trạng thái giao dịch.
2.8.1. Các trạng thái giao dịch
Trong quá trình điều chuyển hàng hóa, giao dịch Saga được quản lý thông qua các trạng thái nhằm thể hiện tiến trình thực hiện và kết quả của nghiệp vụ.
Các trạng thái chính được sử dụng trong quy trình gồm:
Trạng thái	Ý nghĩa
WAITING_SOURCE_CONFIRMATION	Đang chờ kho xuất xác nhận thực hiện điều chuyển
TRANSFER_OUT	Kho xuất đã thực hiện xuất hàng
IN_TRANSIT	Hàng hóa đang trong quá trình vận chuyển
RECEIVED_WITH_DISCREPANCY	Kho nhận đã tiếp nhận nhưng phát hiện sai lệch về số lượng hoặc thông tin hàng hóa
COMPENSATION_REQUIRED	Giao dịch phát sinh lỗi và cần thực hiện thao tác bù trừ
Các trạng thái này giúp hệ thống phân biệt từng giai đoạn của giao dịch, từ lúc chờ xác nhận tại kho xuất đến khi phát sinh vấn đề cần xử lý.
2.8.2. Quy trình thực hiện giao dịch
Quy trình Saga được áp dụng chủ yếu cho nghiệp vụ điều chuyển hàng hóa giữa các chi nhánh. Một giao dịch điều chuyển có thể được thực hiện theo các bước sau:
	Tạo yêu cầu điều chuyển: Hệ thống phân tích nhu cầu hàng hóa và đưa ra đề xuất điều chuyển. Quản trị viên xem xét và phê duyệt đề xuất trước khi tạo giao dịch điều chuyển chính thức.
	Khởi tạo giao dịch Saga: Cơ sở dữ liệu trung tâm tạo thông tin giao dịch, xác định kho xuất, kho nhận, sản phẩm và số lượng cần điều chuyển. Trạng thái ban đầu là WAITING_SOURCE_CONFIRMATION.
	Xác nhận tại kho xuất: Kho xuất tiếp nhận yêu cầu và kiểm tra số lượng tồn kho khả dụng. Nếu đủ điều kiện, kho thực hiện nghiệp vụ xuất hàng.
	Cập nhật trạng thái xuất hàng: Sau khi xuất hàng thành công, hệ thống cập nhật trạng thái giao dịch thành TRANSFER_OUT.
	Theo dõi quá trình vận chuyển: Hàng hóa được ghi nhận đang trong quá trình vận chuyển. Hệ thống cập nhật trạng thái IN_TRANSIT để theo dõi giao dịch.
	Tiếp nhận tại kho nhận: Kho nhận kiểm tra hàng hóa thực tế và xác nhận số lượng nhận được.
	Hoàn tất hoặc xử lý sai lệch: Nếu hàng hóa được tiếp nhận đúng yêu cầu, hệ thống cập nhật kết quả hoàn tất giao dịch. Nếu phát hiện sai lệch, giao dịch được ghi nhận trạng thái RECEIVED_WITH_DISCREPANCY để tiếp tục kiểm tra và xử lý.
Sơ đồ quy trình Saga điều chuyển hàng hóa:
 
Hình 2.18. Quy trình Saga điều chuyển hàng hóa
2.8.3. Cơ chế theo dõi tiến trình
Để quản lý các giao dịch điều chuyển đang diễn ra, hệ thống sử dụng cơ sở dữ liệu trung tâm để lưu trữ thông tin giao dịch và theo dõi quá trình thực hiện Saga.
Một số thành phần dữ liệu phục vụ việc theo dõi gồm:
	saga_transaction: Lưu trữ thông tin giao dịch Saga, phục vụ việc quản lý tiến trình và trạng thái của giao dịch.
	saga_monitoring: Hỗ trợ theo dõi hoạt động của giao dịch, ghi nhận thông tin phục vụ kiểm tra và giám sát.
	dieu_chuyen_central: Lưu thông tin điều chuyển hàng hóa tại cơ sở dữ liệu trung tâm.
	transfer_recommendation: Lưu các đề xuất điều chuyển được tạo từ quá trình phân tích và dự báo nhu cầu.
Thông qua các thành phần này, hệ thống có thể theo dõi kho xuất, kho nhận, sản phẩm, số lượng điều chuyển và trạng thái xử lý. Quản trị viên có thể kiểm tra những giao dịch đang chờ xác nhận, đang vận chuyển hoặc gặp sự cố để có phương án xử lý phù hợp.
2.8.4. Xử lý lỗi và bù trừ giao dịch
Trong quá trình thực hiện giao dịch Saga, các lỗi có thể phát sinh do mất kết nối giữa các chi nhánh, kho xuất không đủ số lượng hàng hóa, kho nhận không xác nhận được hàng hoặc số lượng hàng thực tế không khớp với số lượng điều chuyển.
Để hạn chế ảnh hưởng của các lỗi này, hệ thống sử dụng cơ chế xử lý lỗi và bù trừ giao dịch.
Các trường hợp xử lý lỗi:
Tình huống	Hướng xử lý
Kho xuất không đủ hàng	Không thực hiện xuất hàng và ghi nhận giao dịch cần xử lý
Mất kết nối trong quá trình đồng bộ	Ghi nhận lỗi và tiếp tục xử lý khi kết nối được khôi phục
Kho nhận chưa xác nhận hàng	Giữ trạng thái giao dịch đang chờ xử lý
Số lượng hàng nhận không khớp	Ghi nhận RECEIVED_WITH_DISCREPANCY và kiểm tra sai lệch
Giao dịch không thể tiếp tục	Chuyển sang COMPENSATION_REQUIRED để thực hiện bù trừ phù hợp
Cơ chế bù trừ giao dịch:
Bù trừ giao dịch là quá trình thực hiện các thao tác nghiệp vụ nhằm khắc phục ảnh hưởng của những bước đã thực hiện trước đó khi giao dịch Saga không thể hoàn tất theo kế hoạch.
Ví dụ, khi kho xuất đã trừ số lượng hàng khỏi tồn kho nhưng giao dịch không thể tiếp tục do phát sinh sự cố, hệ thống cần xác định tình trạng thực tế của hàng hóa trước khi thực hiện thao tác bù trừ. Nếu hàng vẫn còn tại kho xuất và chưa được bàn giao vận chuyển, hệ thống có thể thực hiện nghiệp vụ nhập trả để khôi phục số lượng tồn kho. Nếu hàng đã được bàn giao hoặc đang vận chuyển, hệ thống cần ghi nhận trạng thái thực tế và xử lý theo quy trình phù hợp, tránh hoàn trả tồn kho khi hàng vẫn đang trên đường vận chuyển.
Quy trình xử lý bù trừ được mô tả như sau:
 
Hình 2.19. Quy trình xử lí giao dịch
Cần lưu ý rằng thao tác bù trừ không đơn giản là xóa dữ liệu hoặc đưa giao dịch về trạng thái ban đầu. Hệ thống phải căn cứ vào các bước đã thực hiện và tình trạng thực tế của hàng hóa để lựa chọn thao tác phù hợp, đảm bảo số lượng tồn kho giữa các chi nhánh không bị sai lệch.
Kết luận
Việc áp dụng Saga Pattern giúp hệ thống quản lý các giao dịch điều chuyển hàng hóa giữa những cơ sở dữ liệu độc lập. Thông qua việc chia giao dịch thành các bước nhỏ, theo dõi trạng thái và thực hiện bù trừ khi có lỗi, hệ thống có thể kiểm soát tốt hơn các giao dịch phân tán. Cơ chế này góp phần hạn chế sai lệch dữ liệu tồn kho và nâng cao khả năng xử lý sự cố trong quá trình điều chuyển hàng hóa giữa các chi nhánh.
 
CHƯƠNG 3. XÂY DỰNG VÀ TRIỂN KHAI HỆ THỐNG
3.1. Môi trường và công cụ triển khai
3.1.1. Cấu hình máy tính và môi trường phát triển
Hệ thống Quản lý kho phân tán đa chi nhánh (WarehouseManagement) được thiết kế và triển khai thử nghiệm trên môi trường phần cứng và hệ điều hành tiêu chuẩn phục vụ nghiên cứu và phát triển phần mềm phân tán.
	Cấu hình phần cứng máy chủ phát triển (Development Workstation):
+ Bộ vi xử lý (CPU): Intel Core i7 / AMD Ryzen 7 (tối thiểu 8 cores / 16 threads) nhằm đảm bảo khả năng ảo hóa đồng thời nhiều container cơ sở dữ liệu và message broker.
+ Bộ nhớ trong (RAM): 16 GB DDR4/DDR5 (khuyến nghị 32 GB) để duy trì hoạt động song song của 4 node PostgreSQL, MongoDB, Kafka, backend Node.js, frontend Vite và tiến trình Python ETL/ML.
+ Ổ đĩa lưu trữ: 512 GB SSD NVMe M.2 với tốc độ đọc/ghi ngẫu nhiên cao (IOPS >    200,000) nhằm tối ưu hóa các thao tác I/O cơ sở dữ liệu phân tán và ghi log thời gian thực.
+ Hệ điều hành: Microsoft Windows 11 Pro 64-bit tích hợp hệ thống máy ảo Windows Subsystem for Linux (WSL2, nhân Linux 5.15+).
	Môi trường runtime và công cụ lập trình:
+ Node.js: Phiên bản v20.14.9 LTS (JavaScript runtime xây dựng trên V8 engine).
+TypeScript: Phiên bản v5.5.2 phục vụ kiểm tra kiểu tĩnh (Static Typing) cho toàn bộ backend Express.
+ Python: Phiên bản 3.11.5 / 3.14.8 phục vụ phân hệ ETL Data Lakehouse, huấn luyện Machine Learning và kiểm định chất lượng dữ liệu.
+ Docker Engine: Phiên bản 27.x và Docker Compose v2.x quản lý vòng đời cụm container phân tán.
+ Trình quản lý gói: npm v10.x cho Node.js, pip cho Python.
+Môi trường quản trị CSDL: DBeaver Community Edition v24.x, pgAdmin 4, MongoDB Compass.
3.1.2. Các công nghệ sử dụng
Bảng dưới đây tổng hợp toàn bộ ngăn xếp công nghệ (Technology Stack) được ứng dụng trong dự án:
Thành phần hệ thống	Công nghệ / Thư viện	Phiên bản	Vai trò & Mục đích sử dụng
Backend Core	Node.js / Express.js	4.19.2	RESTful API Server, điều phối nghiệp vụ và định tuyến truy vấn CSDL.
Ngôn ngữ Backend	TypeScript	5.5.2	Đảm bảo tính chặt chẽ về dữ liệu, giảm thiểu lỗi runtime trong hệ thống phân tán.
CSDL Chi nhánh	PostgreSQL	16-alpine	CSDL phân tán tại Hà Nội (HN01), Đà Nẵng (DN01), TP.HCM (HCM01).
CSDL Trung tâm	PostgreSQL	16-alpine	CSDL trung ương (Central), lưu trữ Master Data, Saga State và CQRS Read-Model.
Event Store / Audit	MongoDB	7.0	Lưu trữ lịch sử sự kiện (Event Sourcing), vết kiểm toán (Audit Trail) bất khả biến.
Message Broker	Apache Kafka (KRaft)	3.7.0	Hàng đợi tin nhắn phân tán, truyền tải sự kiện điều chuyển và xuất nhập realtime.
Data Lakehouse	Python / Parquet / Delta	3.11+	Phân tầng dữ liệu Bronze →\rightarrow→ Silver →\rightarrow→ Gold và hỗ trợ Time Travel.
Data Mining / ML	XGBoost, Scikit-learn, Pandas	1.5+	Dự báo nhu cầu xuất kho, phân hạng ABC-XYZ, gợi ý điều chuyển kho tự động.
Frontend UI	React / TypeScript / Vite	19.2 / 8.3	Giao diện Single Page Application (SPA), trực quan hóa dữ liệu tồn kho và điều chuyển.
CSS Framework	Tailwind CSS v4	4.3.3	Thiết kế giao diện hiện đại, responsive, hỗ trợ Dark/Light mode linh hoạt.
Kiểm thử (Testing)	Vitest, Supertest, Unittest	4.1 / 7.3	Kiểm thử đơn vị (Unit), tích hợp API, Saga, Concurrency và Stress Testing.
Reverse Proxy	Nginx	Alpine	Cổng giao tiếp thống nhất (API Gateway), load balancing và phục vụ Frontend tĩnh.
3.1.3. Cấu hình Docker
Hệ thống sử dụng cơ chế container hóa thông qua tệp docker-compose.yml, thiết lập mạng ảo bridge chuyên dụng warehouse_net (subnet: 172.20.0.0/16) giúp các dịch vụ cô lập hoàn toàn với bên ngoài nhưng giao tiếp thông suốt nội bộ qua tên miền dịch vụ (Service Discovery).
yaml
version: '3.8'
networks:
 warehouse_net:
   driver: bridge
   ipam:
     config:
       - subnet: 172.20.0.0/16
services:
 # 1. PostgreSQL Node Hà Nội (HN01)
 warehouse_postgres_hn:
   image: postgres:16-alpine
   container_name: warehouse_postgres_hn
   environment:
     POSTGRES_USER: admin
     POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-admin123}
     POSTGRES_DB: warehouse_hn
   ports:
     - "5433:5432"
   volumes:
     - pg_hn_data:/var/lib/postgresql/data
     - ./nodes/node_hn:/docker-entrypoint-initdb.d
   networks:
     - warehouse_net
 # 2. PostgreSQL Node Đà Nẵng (DN01)
 warehouse_postgres_dn:
   image: postgres:16-alpine
   container_name: warehouse_postgres_dn
   environment:
     POSTGRES_USER: admin
     POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-admin123}
     POSTGRES_DB: warehouse_dn
   ports:
     - "5434:5432"
   volumes:
     - pg_dn_data:/var/lib/postgresql/data
     - ./nodes/node_dn:/docker-entrypoint-initdb.d
   networks:
     - warehouse_net
 # 3. PostgreSQL Node TP. Hồ Chí Minh (HCM01)
 warehouse_postgres_hcm:
   image: postgres:16-alpine
   container_name: warehouse_postgres_hcm
   environment:
     POSTGRES_USER: admin
     POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-admin123}
     POSTGRES_DB: warehouse_hcm
   ports:
     - "5435:5432"
   volumes:
     - pg_hcm_data:/var/lib/postgresql/data
     - ./nodes/node_hcm:/docker-entrypoint-initdb.d
   networks:
     - warehouse_net
 # 4. PostgreSQL Node Trung tâm (Central)
 warehouse_postgres_central:
   image: postgres:16-alpine
   container_name: warehouse_postgres_central
   environment:
     POSTGRES_USER: admin
     POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-admin123}
     POSTGRES_DB: warehouse_central
   ports:
     - "5436:5432"
   volumes:
     - pg_central_data:/var/lib/postgresql/data
     - ./data_center/central_database:/docker-entrypoint-initdb.d
   networks:
     - warehouse_net
 # 5. MongoDB Lưu trữ Event Logs & Vết kiểm toán
 warehouse_mongodb:
   image: mongo:7.0
   container_name: warehouse_mongodb
   ports:
     - "27018:27017"
   volumes:
     - mongo_data:/data/db
   networks:
     - warehouse_net
 # 6. Apache Kafka Message Broker (Chế độ KRaft không cần Zookeeper)
 warehouse_kafka:
   image: confluentinc/cp-kafka:7.6.0
   container_name: warehouse_kafka
   ports:
     - "9092:9092"
     - "9094:9094"
   environment:
     KAFKA_NODE_ID: 1
     KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: 'CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT'
     KAFKA_ADVERTISED_LISTENERS: 'PLAINTEXT://warehouse_kafka:9092,PLAINTEXT_HOST://localhost:9094'
     KAFKA_PROCESS_ROLES: 'broker,controller'
     KAFKA_CONTROLLER_QUORUM_VOTERS: '1@warehouse_kafka:29093'
     KAFKA_LISTENERS: 'PLAINTEXT://0.0.0.0:9092,CONTROLLER://0.0.0.0:29093,PLAINTEXT_HOST://0.0.0.0:9094'
     KAFKA_INTER_BROKER_LISTENER_NAME: 'PLAINTEXT'
     KAFKA_CONTROLLER_LISTENER_NAMES: 'CONTROLLER'
     CLUSTER_ID: 'MkU3OEVBNTcwNTJENDM2Qk'
   networks:
     - warehouse_net
3.1.4. Cấu hình các cơ sở dữ liệu
Kiến trúc cơ sở dữ liệu áp dụng nguyên lý Phân mảnh dữ liệu ngang (Horizontal Fragmentation) kết hợp mô hình Database-per-Node. Mỗi kho vật lý quản trị một máy chủ cơ sở dữ liệu độc lập nhằm tối đa hóa khả năng tự chủ cục bộ (Local Autonomy):
Quy ước cổng và chuỗi kết nối:
	Node Hà Nội: postgresql://admin:admin123@localhost:5433/warehouse_hn
	Node Đà Nẵng: postgresql://admin:admin123@localhost:5434/warehouse_dn
	Node TP.HCM: postgresql://admin:admin123@localhost:5435/warehouse_hcm
	Node Trung tâm: postgresql://admin:admin123@localhost:5436/warehouse_centra
	MongoDB: mongodb://127.0.0.1:27018/warehouse_events
3.2. Triển khai cơ sở dữ liệu
3.2.1. Triển khai PostgreSQL trung tâm (warehouse_central)
Node trung tâm đóng vai trò là kho lưu trữ dữ liệu danh mục dùng chung (Master Data), điều phối các giao dịch phân tán Saga, tiếp nhận báo cáo tổng hợp (CQRS Read-Model) và quản lý người dùng toàn hệ thống.
	Nhóm bảng Master Data:
+ kho: Quản lý danh mục kho trực thuộc (HN01, DN01, HCM01).
+ nhom_san_pham: Phân loại nhóm hàng hóa (Điện tử, Gia dụng, Thời trang...).
+ san_pham: Danh mục sản phẩm toàn quốc (ma_sp, ten_sp, don_gia_nhap, don_gia_xuat, don_vi_tinh).
+ nguoi_dung: Danh sách tài khoản, mật khẩu băm bcrypt, phân quyền vai trò (ADMIN, QUAN_LY_KHO, NHAN_VIEN_KHO, DIEU_PHOI, DATA_ANALYST).
	Nhóm bảng Saga Orchestrator & Giám sát:
+ saga_transaction: Quản lý trạng thái vòng đời của giao dịch phân tán liên kho.
+ vwh_transfer: Quản lý thực thể "Kho hàng ảo" (Virtual Warehouse - VWH) đại diện cho số lượng hàng hóa đang trên đường vận chuyển.
+ transfer_discrepancy: Ghi nhận sự cố chênh lệch số lượng giữa hàng thực tế xuất và hàng thực tế nhận.
+ saga_compensation_request: Hàng đợi các yêu cầu giao dịch bù trừ (Compensating Transactions) khi có lỗi hoặc thiếu hàng.
+ processed_event: Bảng chống trùng lặp sự kiện (Idempotency Consumer), lưu vết các UUID sự kiện đã xử lý thành công.
+ node_status: Giám sát nhịp tim (Heartbeat) và tình trạng kết nối mạng của từng node chi nhánh.
3.2.2. Triển khai PostgreSQL Hà Nội, Đà Nẵng và TP. Hồ Chí Minh
Mỗi node chi nhánh sở hữu lược đồ CSDL được phân mảnh theo tiêu chí địa lý (ma_kho), chỉ lưu trữ các giao dịch phát sinh trực tiếp tại kho đó:
Nhóm bảng Nghiệp vụ kho (OLTP):
	phieu_nhap & ct_phieu_nhap: Phiếu yêu cầu nhập hàng, thông tin nhà cung cấp, kiểm đếm thực nhận và trạng thái phê duyệt.
	phieu_xuat & ct_phieu_xuat: Phiếu yêu cầu xuất kho giao cho khách hàng hoặc đại lý.
	ton_kho: Số lượng hàng hóa thực tế đang nằm trong kho (so_luong_kha_dung, so_luong_tam_giu).
	stock_ledger: Sổ cái kho ghi nhận mọi biến động tăng/giảm tồn kho theo từng giao dịch với số thứ tự định danh liên tục.
	stock_reservation: Khóa mềm số lượng hàng hóa tạm giữ cho các đơn hàng xuất hoặc các lệnh điều chuyển chờ xác nhận.
	phan_bo_o_ke & vi_tri_kho: Quản lý chi tiết vị trí tọa độ kệ hàng (Storage Bins) theo sơ đồ slotting 2D.
	outbox_event: Bảng Transactional Outbox lưu trữ các sự kiện nghiệp vụ phát sinh cục bộ chờ gửi về Central và Kafka.
3.2.3. Tạo bảng, ràng buộc và chỉ mục
Để đảm bảo tính nhất quán dữ liệu ở cấp độ động cơ lưu trữ (Storage Engine Level), hệ thống thiết lập hệ thống ràng buộc toàn vẹn nghiêm ngặt:
	Ràng buộc kiểm tra số lượng không âm (Quantity Constraints):

 sql
	-- Đảm bảo số lượng tồn kho không bao giờ âm
	ALTER TABLE ton_kho ADD CONSTRAINT chk_ton_kho_so_luong
	CHECK (so_luong >= 0);
	-- Đảm bảo số lượng xuất và nhận trong Saga VWH hợp lệ
	ALTER TABLE vwh_transfer ADD CONSTRAINT chk_vwh_quantity_export
	CHECK (so_luong_xuat > 0);
	ALTER TABLE vwh_transfer ADD CONSTRAINT chk_vwh_quantity_transit
	CHECK (so_luong_dang_van_chuyen >= 0 AND so_luong_dang_van_chuyen = (so_luong_xuat - so_luong_da_nhan));
	Ràng buộc trạng thái hữu hạn (State Machine Constraints):

 sql
	ALTER TABLE saga_transaction ADD CONSTRAINT chk_saga_status
	CHECK (status IN ('RUNNING', 'SUCCESS', 'FAILED', 'CANCELLED'));
	ALTER TABLE vwh_transfer ADD CONSTRAINT chk_vwh_status
	CHECK (trang_thai IN ('IN_TRANSIT', 'PARTIALLY_RECEIVED', 'RECEIVED', 'DISCREPANCY', 'COMPENSATING', 'CLOSED'));
	Chỉ mục tối ưu hóa hiệu năng truy vấn (Performance Indexes):

 sql
	-- Chỉ mục tìm kiếm nhanh tồn kho theo sản phẩm
	CREATE INDEX idx_tonkho_sp ON ton_kho (ma_sp);
	CREATE INDEX idx_tonkho_kho_sp ON ton_kho (ma_kho, ma_sp);
	-- Chỉ mục quét sự kiện chưa gửi trong Transactional Outbox
	CREATE INDEX idx_outbox_pending ON outbox_event (status, created_at)
	WHERE status = 'PENDING';
	-- Chỉ mục tìm kiếm vết Saga điều chuyển
	CREATE INDEX idx_saga_maphieu ON saga_transaction (ma_phieu_dc);
	CREATE INDEX idx_vwh_saga ON vwh_transfer (saga_id);
3.2.4. Kiểm tra kết nối giữa các cơ sở dữ liệu
Khả năng kết nối giữa backend và 4 node PostgreSQL được kiểm tra định kỳ thông qua cơ chế Connection Pool Keep-Alive trong backend/src/config/postgresql.ts:
Typescript:
// Trích xuất cấu hình khởi tạo Pool kiểm tra kết nối
export const pools: Record<string, Pool> = {
 HN: new Pool({ host: 'localhost', port: 5433, database: 'warehouse_hn', user: 'admin' }),
 DN: new Pool({ host: 'localhost', port: 5434, database: 'warehouse_dn', user: 'admin' }),
 HCM: new Pool({ host: 'localhost', port: 5435, database: 'warehouse_hcm', user: 'admin' }),
 CENTRAL: new Pool({ host: 'localhost', port: 5436, database: 'warehouse_central', user: 'admin' }),
};
Khi khởi động hệ thống, một truy vấn kiểm tra SELECT NOW() được thực thi đồng thời trên cả 4 pool. Nếu một node bị mất kết nối, hệ thống kích hoạt cảnh báo qua node_status và tạm ngắt việc định tuyến giao dịch đến node đó mà không làm sập các node còn lại.
3.3. Xây dựng Backend
3.3.1. Xây dựng cấu trúc dự án
Backend được tổ chức theo kiến trúc phân lớp chuẩn hóa (Layered Architecture) nhằm tách biệt rõ ràng giữa tầng tiếp nhận yêu cầu, tầng nghiệp vụ và tầng truy cập dữ liệu:
backend/
├── src/
│   ├── app.ts                 # Điểm khởi tạo Express App, middleware và đăng ký router
│   ├── config/                # Cấu hình kết nối PostgreSQL pools và MongoDB Mongoose
│   ├── controllers/           # Tầng tiếp nhận HTTP request & điều phối response
│   ├── services/              # Tầng xử lý logic nghiệp vụ và tính toán lõi
│   ├── repositories/          # Tầng thực thi các truy vấn SQL trực tiếp trên CSDL
│   ├── middlewares/           # Tầng tiền xử lý: auth.ts (JWT), roleGuard.ts, dbSelector.ts
│   ├── workers/               # Tiến trình nền Outbox Relay Worker và CDC poller
│   ├── kafka/                 # Cấu hình Kafka Producer, Consumer và Quản lý Topics
│   └── routes/                # Khai báo các tuyến đường RESTful API
└── tests/                     # Toàn bộ test suite Vitest (Unit, API, Saga, Concurrency, Load)
3.3.2. Xây dựng kết nối cơ sở dữ liệu và bộ định tuyến đa CSDL (dbSelector)
Trong hệ thống phân tán, người dùng thuộc các kho khác nhau phải thao tác trên các cơ sở dữ liệu vật lý khác nhau. Middleware dbSelector.ts chịu trách nhiệm giải quyết động kết nối:
Typescript:
// Trích xuất logic phân phối kết nối trong dbSelector.ts
export const dbSelector = (req: CustomRequest, res: Response, next: NextFunction): void => {
 const { vai_tro, ma_kho } = req.user;
 const centralRoles = ['ADMIN', 'DIEU_PHOI', 'DATA_ANALYST'];
 let requestedKho = (req.query?.ma_kho as string) || (req.headers['x-warehouse-id'] as string);
 if (centralRoles.includes(vai_tro)) {
   // Tài khoản cấp cao: có quyền truy cập Central hoặc chỉ định kho chi nhánh cụ thể
   req.dbPool = requestedKho ? getDbPool(requestedKho) : getDbPool('CENTRAL');
   req.maKhoContext = requestedKho || 'CENTRAL';
 } else {
   // Nhân viên chi nhánh: Bị khóa chặt vào database của kho được phân công
   req.dbPool = getDbPool(ma_kho);
   req.maKhoContext = ma_kho.toUpperCase();
 }
 next();
};
3.3.3. Chi tiết các nhóm API nghiệp vụ lõi
Nhóm API	Tuyến đường (Endpoint)	Method	Phân quyền (Roles)	Chức năng nghiệp vụ chính
Xác thực	/api/v1/auth/login	POST	Public	Đăng nhập hệ thống, cấp phát JWT Bearer Token chứa thông tin vai trò và mã kho.
Master Data	/api/v1/master-data	GET	Authenticated	Truy vấn danh mục dùng chung: danh sách kho, sản phẩm, nhóm sản phẩm.
Nhập kho	/api/v1/inventory/import	GET	Staff / Admin	Đọc lịch sử phiếu nhập kho theo từng chi nhánh hoặc toàn quốc.
	/api/v1/inventory/import	POST	Staff / Admin	Giai đoạn 1: Tạo yêu cầu nhập hàng (CHO_DUYET).
	/api/v1/inventory/import/:id/approve	POST	Manager / Admin	Giai đoạn 1b: Quản lý kho phê duyệt phiếu nhập (DA_DUYET).
	/api/v1/inventory/import/:id/confirm-receive	POST	Staff / Admin	Giai đoạn 2: Kiểm đếm thực tế (Đủ 100% →\rightarrow→ DA_NHAP, Thiếu →\rightarrow→ THIEU_HANG).
	/api/v1/inventory/import/:id/accept-shortage	POST	Manager / Admin	Giai đoạn 3a: Quản lý chấp nhận thiếu hàng và chốt sổ phiếu nhập.
Xuất kho	/api/v1/inventory/export	GET	Staff / Admin	Lấy danh sách phiếu xuất kho.
	/api/v1/inventory/export	POST	Staff / Admin	Tạo yêu cầu xuất kho (Kiểm tra và khóa hàng khả dụng với FOR UPDATE).
	/api/v1/inventory/export/:id/approve	POST	Manager / Admin	Quản lý kho duyệt phiếu xuất.
	/api/v1/inventory/export/:id/confirm-ship	POST	Staff / Admin	Nhân viên xuất hàng thực tế, trừ tồn kho và ghi nhật ký Outbox.
Tồn kho	/api/v1/inventory	GET	Authenticated	Lấy tồn kho thời gian thực của từng sản phẩm kèm số lượng khả dụng/tạm giữ.
	/api/v1/slotting/bins	GET	Staff / Admin	Lấy danh sách và trạng thái vị trí ô kệ (Storage Bins) trong kho.
Điều chuyển	/api/v1/transfer	POST	Coordinator / Admin	Khởi tạo lệnh điều chuyển liên kho, kích hoạt Saga Distributed Coordinator.
	/api/v1/transfer/:id/approve	POST	Manager / Admin	Quản lý kho xuất duyệt lệnh điều chuyển.
	/api/v1/transfer/:id/source-confirm	POST	Staff / Admin	Kho xuất xác nhận chuẩn bị hàng và tạm giữ tồn kho.
	/api/v1/transfer/:id/source-ship	POST	Staff / Admin	Xuất hàng lên phương tiện vận chuyển, chuyển trạng thái kho ảo IN_TRANSIT.
	/api/v1/transfer/:id/destination-receive	POST	Staff / Admin	Kho đích kiểm đếm, ghi nhận nhận hàng, phát hiện lệch và hoàn tất Saga.
Thống kê	/api/v1/dashboard/summary	GET	Authenticated	Tổng hợp chỉ số tồn kho, đơn chờ xử lý, số lượng giao dịch trong ngày.
	/api/v1/dashboard/io-statistics	GET	Authenticated	Thống kê sản lượng xuất/nhập theo ngày, tháng, kho hoặc toàn quốc.

3.4. Xây dựng Frontend
Frontend được phát triển dưới dạng ứng dụng đơn trang (Single Page Application - SPA) sử dụng React 19, TypeScript và Vite, giao tiếp với Backend thông qua Axios client có gắn kèm interceptor tự động chèn JWT token:
1. Giao diện Đăng nhập (Login.tsx): Xác thực người dùng, hiển thị thông tin tài khoản demo nhanh cho giảng viên/hội đồng chấm thi, lưu trữ thông tin session và token vào localStorage.
2. Giao diện Quản lý Sản phẩm (StockCatalog.tsx): Hiển thị danh mục sản phẩm toàn quốc, nhóm hàng, đơn giá niêm yết, đơn vị tính và hỗ trợ bộ lọc tìm kiếm theo từ khóa.
3. Giao diện Nhập kho (Import.tsx): Giao diện 3 giai đoạn trực quan: Form lập phiếu yêu cầu, bảng danh sách chờ duyệt, modal kiểm đếm thực nhận và modal xử lý chênh lệch hàng thiếu.
4. Giao diện Xuất kho (Export.tsx): Hiển thị danh sách phiếu xuất, cảnh báo tức thời trên giao diện nếu số lượng yêu cầu xuất vượt quá tồn kho khả dụng hiện tại.
5. Giao diện Quản lý Tồn kho & Bản đồ ô kệ (Inventory.tsx): Bảng chi tiết tồn kho từng sản phẩm theo kho lựa chọn; tích hợp bản đồ kho 2D hiển thị trực quan tỷ lệ lấp đầy của từng ô kệ (Aisle, Rack, Shelf, Bin) với mã màu trạng thái (Trống, Đang chứa, Đầy, Bảo trì).
6. Giao diện Điều chuyển liên kho (Transfer.tsx): Hiển thị tiến trình Saga 5 bước trực quan qua sơ đồ bước (Step Tracker): Khởi tạo →\rightarrow→ Duyệt →\rightarrow→ Xuất hàng →\rightarrow→ Đang vận chuyển →\rightarrow→ Đã tiếp nhận.
7. Giao diện Giám sát & Quản trị hệ thống (Monitoring.tsx & BackupRecovery.tsx): Dành riêng cho vai trò ADMIN, hiển thị trạng thái kết nối thời gian thực của 4 node PostgreSQL, MongoDB, Kafka, tỷ lệ hoàn thành Outbox và bảng điều khiển sao lưu/phục hồi thảm họa.
8. Giao diện Báo cáo & Dự báo AI (Dashboard.tsx & DataMining.tsx): Trực quan hóa biểu đồ doanh thu xuất kho, biểu đồ phân loại sản phẩm theo ma trận ABC-XYZ và bảng gợi ý điều chuyển hàng tự động từ mô hình học máy.
3.5. Xây dựng cơ chế đồng bộ dữ liệu (Transactional Outbox)
Nhằm giải quyết bài toán "Hai pha ghi không thể chia cắt" (Dual-Write Problem) trong hệ thống phân tán khi vừa phải ghi dữ liệu vào CSDL cục bộ vừa phải phát sự kiện lên Kafka/Central, hệ thống ứng dụng mô hình Transactional Outbox Pattern:


	Xử lý đồng thời không nghẽn khóa (FOR UPDATE SKIP LOCKED): Cho phép nhiều tiến trình Worker chạy song song cùng lúc trên cùng một database chi nhánh mà không cạnh tranh khóa hay gây deadlock.
	Bảo đảm tính lũy đẳng (Idempotency): Central DB sử dụng bảng processed_event với khóa chính event_id UUID. Nếu một sự kiện bị gửi lặp lại do lỗi timeout mạng, mệnh đề ON CONFLICT (event_id) DO NOTHING bảo đảm sự kiện không bị nhân đôi dữ liệu.
3.6. Xây dựng chức năng điều chuyển hàng hóa (Distributed Saga)
Điều chuyển hàng hóa giữa hai kho vật lý cách xa nhau (ví dụ: Hà Nội →\rightarrow→ Đà Nẵng) là một giao dịch phân tán kéo dài theo thời gian (Long-Running Distributed Transaction). Hệ thống triển khai theo mô hình Saga Orchestrator phối hợp Kho ảo (Virtual Warehouse - VWH):

Các bước thực thi và giao dịch bù trừ (Compensation):
Bước 1 - Tiếp nhận đề xuất: Điều phối viên tạo phiếu DC_HN_DN_xxxx. Central khởi tạo bản ghi trong dieu_chuyen_central và saga_transaction với trạng thái RUNNING.
Bước 2 - Phê duyệt: Quản lý kho nguồn phê duyệt. Backend gửi lệnh khóa mềm số lượng hàng tại kho nguồn thông qua bảng stock_reservation.
Bước 3 - Xuất hàng & Chuyển vào Kho ảo: Nhân viên kho nguồn xuất hàng. Số lượng thực tế được trừ khỏi ton_kho kho nguồn và cộng vào thực thể Kho ảo vwh_transfer trên Central với trạng thái IN_TRANSIT.
Bước 4 - Tiếp nhận tại kho đích:
	Trường hợp A (Nhận đủ): Số lượng tại VWH được giải phóng, cộng trực tiếp vào ton_kho kho đích. Saga cập nhật trạng thái COMPLETED / SUCCESS.
	Trường hợp B (Nhận thiếu - Discrepancy): Nếu xuất 10 nhưng kho đích chỉ nhận được 8, Stored Procedure sp_process_transfer_received tự động tạo bản ghi trong transfer_discrepancy (chênh lệch = 2).
Bước 5 - Kích hoạt bù trừ (Compensating Transaction): Hệ thống tự động tạo yêu cầu trong saga_compensation_request với loại bù trừ RETURN_TO_SOURCE. Tiến trình bù trừ sẽ hoàn trả 2 đơn vị hàng hóa lại tồn kho khả dụng của kho nguồn, bảo toàn tuyệt đối nguyên lý bảo toàn vật chất trong toàn bộ hệ thống.
3.7. Xây dựng phân hệ Data Warehouse
Phân hệ Data Warehouse được thiết kế theo kiến trúc Medallion Architecture (Bronze - Silver - Gold) kết hợp công nghệ hồ dữ liệu hiện đại Lakehouse (Delta Lake / Apache Parquet):
	Bronze Layer (Raw Data): Chứa các bản trích xuất thô định dạng CSV từ 4 node cơ sở dữ liệu (ton_kho, xuat_hang, nhap_hang, dieu_chuyen).
	Silver Layer (Cleaned & Validated Data): Thực hiện loại bỏ bản ghi lỗi, chuẩn hóa định dạng ngày tháng YYYY-MM-DD, xử lý giá trị khuyết thiếu (Missing Values) và xuất báo cáo kiểm định chất lượng dữ liệu (data_quality_report.json).
	Gold Layer (Analytical Marts): Bảng phân tích đa chiều tổng hợp analytical_dataset.csv gồm 21,960 bản ghi hoàn chỉnh, liên kết dữ liệu xuất hàng với thông tin thời tiết địa phương (nhiệt độ, lượng mưa từ Open-Meteo API) và lịch nghỉ lễ quốc gia.
	Hỗ trợ Time Travel: Tích hợp định dạng Parquet với Delta Log cho phép truy vấn lại trạng thái dữ liệu chính xác tại bất kỳ phiên bản nào trong quá khứ (time_travel_version).
3.8. Xây dựng phân hệ Data Mining
3.8.1. Chuẩn bị dữ liệu và kỹ thuật đặc trưng (Feature Engineering)
Nhằm đảm bảo mô hình dự báo không bị hiện tượng rò rỉ dữ liệu (Data Leakage), toàn bộ các đặc trưng dự báo tại ngày ttt đều được tính toán nghiêm ngặt chỉ từ dữ liệu quá khứ (t−1,t−2,...t-1, t-2,...t−1,t−2,...):
	Đặc trưng độ trễ (Lag Features): Lag1 sản lượng hôm qua), Lag7(sản lượng cùng kỳ tuần trước), Lag14
	Đặc trưng thống kê trượt (Rolling Window): Trung bình trượt 7 ngày (Rolling_Mean7), độ lệch chuẩn trượt (Rolling_ Std7).
	Đặc trưng ngoại cảnh: Nhiệt độ trung bình ngày, lượng mưa tích lũy, cờ ngày lễ quốc gia (is_holiday), cờ ngày cuối tuần (is_weekend).
3.8.2. Xây dựng mô hình dự báo nhu cầu (Demand Forecasting)
Hệ thống huấn luyện mô hình học máy XGBoost Regressor kết hợp Random Forest để dự báo nhu cầu xuất kho cho từng cặp (Mã Kho, Mã Sản Phẩm) trong chu kỳ 7 ngày tiếp theo:

y ̂_t=f(Lag_1,Lag_7,Rolling_Mean_7,Temp,Rain,Holiday,DayOfWeek)

	Đánh giá chất lượng mô hình: Mô hình được đánh giá trên tập kiểm thử độc lập (Test Set) nằm hoàn toàn sau tập huấn luyện theo trục thời gian:
+ Sai số tuyệt đối trung bình (MAE): ≈1.28\approx 1.28≈1.28 sản phẩm/ngày.
+ Căn bậc hai sai số toàn phương trung bình (RMSE): ≈2.45\approx 2.45≈2.45.
+  Hệ số xác định (R2R^2R2 Score): Đạt >0.82> 0.82>0.82, phản ánh khả năng  nắm bắt xu hướng nhu cầu rất tốt.
3.8.3. Phân loại hàng hóa theo ma trận ABC-XYZ
Hệ thống tự động phân loại danh mục sản phẩm phục vụ bài toán bố trí ô kệ (Slotting Optimization):
	Phân loại ABC (theo Giá trị / Sản lượng xuất):
+ Nhóm A: 20% sản phẩm đóng góp 80% sản lượng xuất (Ưu tiên bố trí gần cửa xuất hàng).
+ Nhóm B: 30% sản phẩm tiếp theo đóng góp 15% sản lượng xuất.
+ Nhóm C: 50% sản phẩm còn lại chỉ chiếm 5% sản lượng xuất.
Phân loại XYZ (theo Mức độ biến động nhu cầu): Dựa trên Hệ số biến thiên (Coefficient of Variation - CVCVCV): CV=σμCV = \frac{\sigma}{\mu}CV=μσ
+ Nhóm X (CV<0.5CV < 0.5CV<0.5): Nhu cầu ổn định, dự báo chính xác cao.
+ Nhóm Y (0.5≤CV≤1.00.5 \le CV \le 1.00.5≤CV≤1.0): Nhu cầu biến động theo mùa hoặc xu hướng.
+ Nhóm Z (CV>1.0CV > 1.0CV>1.0): Nhu cầu bất thường, khó dự báo.
3.8.4. Thuật toán gợi ý điều chuyển liên kho tối ưu
Phân hệ so sánh Tồn kho thực tế (Stockactual) với Nhu cầu dự báo 7 ngày (DemandforecastDemandforecast) cộng Mức tồn kho an toàn (SafetyStock) để phân loại:
	Kho dư thừa (Surplus Node):

Stock_actual>Demand_forecast+Safety_Stock

	Kho thiếu hụt (Deficit Node:

Stock_actual<Demand_forecast

Thuật toán khớp cặp tối ưu (Greedy Matching Algorithm) sẽ tự động tạo các đề xuất điều chuyển với khối lượng đề xuất hợp lý, giảm thiểu tối đa chi phí vận chuyển đường dài và ngăn ngừa đứt gãy chuỗi cung ứng.

3.9. Tích hợp và hoàn thiện hệ thống
Hệ thống đã được tích hợp toàn diện từ tầng giao diện người dùng đến tầng động cơ lưu trữ phân tán, vượt qua toàn bộ 88 bài kiểm thử tự động với tỷ lệ đạt 100%:
	Tích hợp Frontend và Backend: Toàn bộ các thao tác nghiệp vụ trên giao diện React đều được phản hồi thời gian thực qua REST API; cơ chế xử lý lỗi trả về thông báo thân thiện và tự động refresh trạng thái phiếu.
	Kết nối cơ sở dữ liệu phân tán thông suốt: Kiến trúc multi-pool phân chia rành mạch truy vấn giữa kho chi nhánh và kho trung tâm; bảo đảm tốc độ truy xuất cục bộ <15 ms< 15\text{ ms}<15 ms.
	Đồng bộ sự kiện đáng tin cậy: Cơ chế kết hợp Transactional Outbox và Apache Kafka bảo đảm không mất mát sự kiện (At-least-once delivery) và không xử lý trùng (Idempotent processing).
	Điều phối giao dịch Saga hoàn thiện: Quá trình điều chuyển liên kho được giám sát chặt chẽ qua từng bước; cơ chế phát hiện lệch và kích hoạt giao dịch bù trừ tự động vận hành chính xác 100%.
	Đưa kết quả AI vào hỗ trợ ra quyết định thực tế: Các kết quả dự báo nhu cầu và phân loại ABC-XYZ từ mô hình học máy được hiển thị trực tiếp trên Dashboard, cho phép người quản lý tạo nhanh lệnh điều chuyển chỉ với một thao tác nhấp chuột.
 
CHƯƠNG 4. KIỂM THỬ VÀ ĐÁNH GIÁ HỆ THỐNG
4.1. Môi trường và dữ liệu kiểm thử
4.1.1. Môi trường triển khai
Hệ thống quản lý kho hàng nhiều chi nhánh được xây dựng theo kiến trúc phân tán (Distributed System), trong đó dữ liệu nghiệp vụ được quản lý bởi nhiều PostgreSQL Database Node tương ứng với các chi nhánh khác nhau.
Môi trường triển khai sử dụng các công nghệ sau:
Thành phần	Công nghệ	Vai trò
Backend	Node.js, Express, TypeScript	Xử lý nghiệp vụ và cung cấp API
Frontend	React, Vite, TypeScript	Giao diện người dùng
CSS Framework	Tailwind CSS v4	Xây dựng giao diện
Database nghiệp vụ	PostgreSQL	Lưu trữ dữ liệu quản lý kho
Event Logging	MongoDB	Lưu trữ thông tin sự kiện
Container	Docker	Đóng gói và triển khai các thành phần
Quản lý container	Docker Compose	Khởi chạy môi trường nhiều node
Hệ thống sử dụng ba PostgreSQL Database Node tương ứng với ba chi nhánh:
Mã Node	Chi nhánh	Hệ quản trị
HN01	Hà Nội	PostgreSQL
DN01	Đà Nẵng	PostgreSQL
HCM01	TP. Hồ Chí Minh	PostgreSQL
MongoDB được sử dụng để phục vụ chức năng Event Logging, hỗ trợ ghi nhận các sự kiện phát sinh trong quá trình hoạt động của hệ thống.
4.1.2. Dữ liệu kiểm thử
Dữ liệu kiểm thử được xây dựng nhằm mô phỏng hoạt động quản lý hàng hóa tại ba chi nhánh. Các dữ liệu được sử dụng để kiểm tra những nghiệp vụ như nhập kho, xuất kho, cập nhật tồn kho và điều chuyển hàng hóa.
Bảng dữ liệu minh họa:
Mã sản phẩm	Tên sản phẩm	HN01	DN01	HCM01
SP001	Laptop Dell	100	50	30
SP002	Chuột Logitech	200	150	100
SP003	Bàn phím cơ	80	60	40
SP004	Màn hình Samsung	50	30	20
Ngoài dữ liệu sản phẩm và tồn kho, quá trình kiểm thử còn sử dụng các dữ liệu liên quan đến:
	Thông tin chi nhánh.
	Thông tin phiếu nhập kho.
	Thông tin phiếu xuất kho.
	Thông tin điều chuyển hàng hóa.
	Thông tin sự kiện được ghi nhận trong MongoDB.
4.1.3. Các trường hợp kiểm thử
Các trường hợp kiểm thử được xây dựng dựa trên chức năng nghiệp vụ và kiến trúc phân tán của hệ thống.
Nhóm kiểm thử	Nội dung
Kiểm thử chức năng	Kiểm tra các nghiệp vụ quản lý sản phẩm, nhập kho, xuất kho và tồn kho
Kiểm thử phân tán	Kiểm tra khả năng hoạt động và kết nối của các Database Node
Kiểm thử đồng bộ	Kiểm tra quá trình trao đổi và đồng bộ dữ liệu giữa các chi nhánh
Kiểm thử điều chuyển	Kiểm tra giao dịch chuyển hàng giữa kho nguồn và kho đích
Kiểm thử phân tích	Kiểm tra dữ liệu tổng hợp và kết quả dự báo nếu phân hệ này được triển khai
4.2. Kiểm thử các chức năng quản lý kho
4.2.1. Kiểm thử nhập kho
Mục tiêu: Kiểm tra khả năng tiếp nhận hàng hóa và cập nhật chính xác số lượng tồn kho sau khi thực hiện nghiệp vụ nhập kho.
Các trường hợp kiểm thử:
Mã TC	Trường hợp kiểm thử	Dữ liệu đầu vào	Kết quả mong đợi
TC01	Nhập kho hợp lệ	SP001, số lượng 20	Nhập kho thành công
TC02	Nhập kho với số lượng bằng 0	SP001, số lượng 0	Không chấp nhận
TC03	Nhập kho với số lượng âm	SP001, số lượng -10	Không chấp nhận
TC04	Nhập kho với sản phẩm không tồn tại	SP999, số lượng 10	Thông báo lỗi
TC05	Kiểm tra tồn kho sau nhập	SP001, nhập thêm 20	Tồn kho tăng tương ứng
Ví dụ: Chi nhánh HN01 đang có 100 sản phẩm SP001. Sau khi nhập thêm 20 sản phẩm, số lượng tồn kho mong đợi là:
100+20=120
4.2.2. Kiểm thử xuất kho
Mục tiêu: Kiểm tra khả năng xuất hàng và đảm bảo số lượng hàng hóa xuất không vượt quá số lượng tồn kho.
Mã TC	Trường hợp kiểm thử	Dữ liệu đầu vào	Kết quả mong đợi
TC06	Xuất kho hợp lệ	SP001, số lượng 10	Xuất kho thành công
TC07	Xuất kho vượt tồn	SP001, số lượng 150	Không cho phép xuất
TC08	Xuất kho với số lượng bằng 0	SP001, số lượng 0	Không chấp nhận
TC09	Xuất kho với số lượng âm	SP001, số lượng -5	Không chấp nhận
TC10	Xuất kho sản phẩm không tồn tại	SP999	Thông báo lỗi
Ví dụ: Tồn kho ban đầu của SP001 tại HN01 là 100 sản phẩm. Sau khi xuất 10 sản phẩm:
100-10=90
Hệ thống cần đảm bảo số lượng tồn kho được cập nhật chính xác sau giao dịch.
4.2.3. Kiểm thử phê duyệt phiếu
Mục tiêu: Kiểm tra quy trình xử lý phiếu nhập kho và xuất kho trong trường hợp hệ thống có hỗ trợ chức năng phê duyệt.
Các trường hợp kiểm thử:
Mã TC	Trường hợp kiểm thử	Kết quả mong đợi
TC11	Phê duyệt phiếu hợp lệ	Phiếu được chuyển sang trạng thái đã duyệt
TC12	Từ chối phiếu	Phiếu được ghi nhận trạng thái từ chối
TC13	Phê duyệt phiếu không tồn tại	Thông báo lỗi
TC14	Người dùng không có quyền phê duyệt	Từ chối thao tác
TC15	Phê duyệt phiếu đã xử lý	Không cho phép xử lý trùng
Các trường hợp trên chỉ áp dụng nếu chức năng phê duyệt và phân quyền đã được triển khai. Trạng thái phiếu và quy tắc phê duyệt cần đối chiếu với source code thực tế.
4.2.4. Kiểm thử cập nhật tồn kho
Mục tiêu: Đảm bảo số lượng hàng hóa trong kho được cập nhật chính xác sau các nghiệp vụ nhập kho, xuất kho và điều chuyển.
Công thức kiểm tra:
Tồn cuối=Tồn đầu+Nhập-Xuất
Ví dụ:
Nghiệp vụ	Số lượng
Tồn kho ban đầu	100
Nhập kho	+20
Xuất kho	-10
Tồn kho cuối	110
Các trường hợp kiểm thử:
Mã TC	Trường hợp kiểm thử	Kết quả mong đợi
TC16	Kiểm tra tồn sau nhập kho	Tồn kho tăng đúng
TC17	Kiểm tra tồn sau xuất kho	Tồn kho giảm đúng
TC18	Xuất vượt tồn kho	Dữ liệu tồn kho không bị âm
TC19	Thực hiện nhiều giao dịch liên tiếp	Tồn kho được tính toán chính xác
TC20	Hai yêu cầu xuất kho đồng thời	Không xuất vượt số lượng khả dụng
4.2.5. Kiểm thử quản lý sản phẩm
Mục tiêu: Kiểm tra khả năng quản lý thông tin hàng hóa trong hệ thống.
Mã TC	Trường hợp kiểm thử	Kết quả mong đợi
TC21	Thêm sản phẩm mới	Sản phẩm được tạo thành công
TC22	Cập nhật thông tin sản phẩm	Thông tin được cập nhật
TC23	Tìm kiếm sản phẩm theo mã	Trả về đúng sản phẩm
TC24	Tìm kiếm sản phẩm không tồn tại	Trả về thông báo phù hợp
TC25	Tạo sản phẩm trùng mã	Không chấp nhận nếu mã sản phẩm yêu cầu duy nhất
4.3. Kiểm thử hệ thống phân tán
4.3.1. Kiểm tra hoạt động của từng chi nhánh
Mục tiêu: Kiểm tra khả năng hoạt động độc lập của các PostgreSQL Database Node tương ứng với từng chi nhánh.
Các trường hợp kiểm thử:
Mã TC	Trường hợp kiểm thử	Kết quả mong đợi
TC26	Kết nối PostgreSQL HN01	Kết nối thành công
TC27	Kết nối PostgreSQL DN01	Kết nối thành công
TC28	Kết nối PostgreSQL HCM01	Kết nối thành công
TC29	Truy vấn dữ liệu tại HN01	Trả về dữ liệu chính xác
TC30	Truy vấn dữ liệu tại DN01	Trả về dữ liệu chính xác
TC31	Truy vấn dữ liệu tại HCM01	Trả về dữ liệu chính xác
Việc kiểm thử nhằm xác định mỗi node có thể tiếp nhận và xử lý các thao tác dữ liệu theo phạm vi được phân công hay không.
4.3.2. Kiểm tra kết nối với trung tâm
Mục tiêu: Kiểm tra khả năng giao tiếp giữa các chi nhánh và thành phần trung tâm của hệ thống, nếu kiến trúc triển khai có thành phần này.
Các trường hợp kiểm thử:
	Kiểm tra Backend có thể kết nối đến các Database Node.
	Kiểm tra khả năng gửi yêu cầu đến node tương ứng.
	Kiểm tra phản hồi khi node không khả dụng.
	Kiểm tra khả năng tiếp tục hoạt động của các node còn lại khi một node gặp sự cố.
Kết quả mong đợi: Các kết nối hoạt động đúng theo cấu hình, lỗi kết nối được phát hiện và xử lý phù hợp.
4.3.3. Kiểm tra trao đổi dữ liệu
Mục tiêu: Kiểm tra khả năng trao đổi dữ liệu giữa các chi nhánh trong các nghiệp vụ có liên quan đến nhiều Database Node.
Ví dụ: Chi nhánh HN01 thực hiện điều chuyển 15 sản phẩm SP001 sang DN01.
Nội dung	HN01	DN01
Tồn kho ban đầu	100	50
Số lượng điều chuyển	-15	+15
Tồn kho mong đợi	85	65
Kết quả mong đợi: Dữ liệu tại kho nguồn và kho đích phản ánh đúng kết quả điều chuyển.
4.3.4. Kiểm tra dữ liệu sau đồng bộ
Mục tiêu: Đảm bảo dữ liệu sau khi trao đổi hoặc đồng bộ giữa các thành phần không bị sai lệch.
Các nội dung kiểm tra:
	Đối chiếu số lượng hàng hóa trước và sau quá trình đồng bộ.
	Kiểm tra dữ liệu tại các chi nhánh có liên quan.
	Kiểm tra sự nhất quán của thông tin giao dịch.
	Kiểm tra các sự kiện được ghi nhận trong MongoDB.
Kết quả mong đợi: Dữ liệu sau đồng bộ phù hợp với kết quả nghiệp vụ đã thực hiện.
4.4. Kiểm thử cơ chế đồng bộ
Mục tiêu của phần kiểm thử này là đánh giá khả năng trao đổi, đồng bộ và duy trì tính toàn vẹn dữ liệu giữa các chi nhánh trong hệ thống quản lý kho phân tán.
Do chưa có thông tin xác nhận chính xác cơ chế đồng bộ đang sử dụng, các trường hợp dưới đây được xây dựng theo hành vi cần kiểm chứng, không mặc định hệ thống sử dụng một công nghệ đồng bộ cụ thể.
4.4.1. Kiểm thử đồng bộ dữ liệu thành công
Mục tiêu: Kiểm tra dữ liệu được truyền và cập nhật chính xác giữa các thành phần có liên quan.
Ví dụ: Khi phát sinh nghiệp vụ điều chuyển hàng hóa từ HN01 sang DN01, kiểm tra kết quả cập nhật tồn kho tại hai chi nhánh.
Nội dung	HN01	DN01
Tồn kho ban đầu	100	50
Điều chuyển	-20	+20
Tồn kho sau giao dịch	80	70
Kết quả mong đợi: Số lượng hàng hóa được cập nhật đúng theo nghiệp vụ điều chuyển.
4.4.2. Kiểm thử dữ liệu trùng lặp
Mục tiêu: Kiểm tra hệ thống khi nhận hoặc xử lý cùng một yêu cầu hay sự kiện nhiều lần.
Ví dụ: Một yêu cầu điều chuyển 10 sản phẩm được gửi hai lần do người dùng thao tác lại hoặc do quá trình truyền dữ liệu bị lặp.
Kết quả mong đợi: Hệ thống cần có biện pháp tránh ghi nhận giao dịch trùng, không làm giảm tồn kho hai lần hoặc tăng tồn kho hai lần ngoài dự kiến.
4.4.3. Kiểm thử mất kết nối
Mục tiêu: Kiểm tra khả năng phát hiện và xử lý khi một Database Node mất kết nối trong quá trình hoạt động.
Ví dụ: Trong khi Backend đang thực hiện nghiệp vụ liên quan đến HN01 và DN01, container PostgreSQL DN01 bị dừng.
Kết quả mong đợi:
	Hệ thống phát hiện lỗi kết nối.
	Không trả về kết quả thành công khi giao dịch chưa hoàn tất.
	Dữ liệu không rơi vào trạng thái sai lệch ngoài quy tắc nghiệp vụ.
	Lỗi được ghi nhận để phục vụ kiểm tra.
4.4.4. Kiểm thử đồng bộ lại sau khi kết nối được khôi phục
Mục tiêu: Kiểm tra trạng thái dữ liệu sau khi Database Node được khôi phục kết nối.
Các bước kiểm thử:
	Tạm dừng một Database Node.
	Thực hiện thao tác có liên quan đến node đó.
	Khởi động lại Database Node.
	Kiểm tra khả năng kết nối.
	Đối chiếu dữ liệu trước và sau khi khôi phục.
Kết quả mong đợi: Node có thể hoạt động trở lại và dữ liệu được xử lý theo cơ chế phục hồi thực tế của hệ thống.
Nếu hệ thống chưa có chức năng tự động retry hoặc đồng bộ lại, cần ghi nhận đây là hạn chế thay vì kết luận chức năng đã hoạt động.
4.5. Kiểm thử giao dịch điều chuyển
Mục tiêu: Kiểm tra tính chính xác và toàn vẹn dữ liệu khi thực hiện điều chuyển hàng hóa giữa các chi nhánh.
Đây là nghiệp vụ quan trọng vì giao dịch có thể liên quan đến nhiều Database Node khác nhau.
4.5.1. Giao dịch thành công
Tình huống: Chi nhánh HN01 điều chuyển 20 sản phẩm SP001 sang DN01.
Dữ liệu ban đầu:
Chi nhánh	Số lượng
HN01	100
DN01	50
Kết quả mong đợi:
Chi nhánh	Trước điều chuyển	Thay đổi	Sau điều chuyển
HN01	100	-20	80
DN01	50	+20	70
Điều kiện kiểm tra:
	Kho nguồn giảm đúng số lượng điều chuyển.
	Kho đích tăng đúng số lượng nhận.
	Thông tin giao dịch được ghi nhận.
	Không phát sinh sai lệch tồn kho.
4.5.2. Giao dịch không đủ hàng
Tình huống: HN01 hiện có 100 sản phẩm nhưng yêu cầu điều chuyển 120 sản phẩm sang DN01.
Kết quả mong đợi:
	Hệ thống từ chối giao dịch.
	Không cho phép tồn kho tại kho nguồn bị âm.
	Dữ liệu tại kho đích không thay đổi.
	Thông báo lỗi phù hợp.
4.5.3. Giao dịch bị từ chối
Tình huống: Giao dịch điều chuyển được gửi đến chi nhánh nhận nhưng không được chấp nhận.
Nội dung cần kiểm tra:
	Trạng thái giao dịch có được ghi nhận chính xác không?
	Tồn kho tại kho nguồn có được giữ nguyên hoặc hoàn lại không?
	Tồn kho tại kho đích có bị tăng sai không?
	Lịch sử giao dịch có phản ánh đúng kết quả không?
Kết quả mong đợi: Giao dịch bị từ chối không làm phát sinh thay đổi tồn kho ngoài quy tắc nghiệp vụ.
4.5.4. Giao dịch nhận thiếu hàng
Tình huống: Kho nguồn gửi 20 sản phẩm nhưng kho nhận chỉ xác nhận nhận được 18 sản phẩm.
Các nội dung cần kiểm tra:
	Số lượng gửi.
	Số lượng thực nhận.
	Số lượng chênh lệch.
	Trạng thái giao dịch.
	Dữ liệu tồn kho tại hai chi nhánh.
Kết quả mong đợi: Hệ thống ghi nhận chính xác số lượng thực nhận và không tự động ghi nhận đủ 20 sản phẩm nếu chỉ nhận được 18 sản phẩm.
4.5.5. Giao dịch xảy ra lỗi giữa các bước
Tình huống: Hệ thống đã xử lý bước cập nhật tại kho nguồn nhưng gặp lỗi khi xử lý tại kho đích.
Ví dụ:
	Backend bắt đầu điều chuyển hàng hóa.
	HN01 thực hiện cập nhật giảm tồn kho.
	DN01 mất kết nối.
	Giao dịch không thể hoàn thành.
Các nội dung cần kiểm tra:
	Dữ liệu tại HN01.
	Dữ liệu tại DN01.
	Trạng thái giao dịch.
	Log sự kiện.
	Khả năng phục hồi dữ liệu.
Kết quả mong đợi: Hệ thống không để giao dịch ở trạng thái thành công khi chưa hoàn thành đầy đủ các bước theo quy tắc nghiệp vụ.
4.5.6. Kiểm tra cơ chế Saga và bù trừ
Saga là một mô hình quản lý giao dịch phân tán, trong đó một giao dịch lớn được chia thành nhiều giao dịch nhỏ. Khi một bước thất bại, hệ thống có thể thực hiện các hành động bù trừ để khôi phục trạng thái nghiệp vụ phù hợp.
Ví dụ minh họa:
Bước	Thao tác	Kết quả
1	Kiểm tra và giữ hàng tại HN01	Thành công
2	Xử lý giao dịch chuyển hàng	Thành công
3	Cập nhật kho DN01	Thất bại
4	Thực hiện bù trừ tại HN01	Khôi phục số lượng đã giữ
Kết quả mong đợi: Khi một bước thất bại, các hành động bù trừ được thực hiện phù hợp, đảm bảo tính toàn vẹn dữ liệu.
Lưu ý: Đây là mô hình kiểm thử Saga về mặt thiết kế. Cần kiểm tra source code để xác định hệ thống có thực sự triển khai Saga và Compensation hay không. Nếu không, phần này phải được chuyển thành đánh giá hạn chế của hệ thống.
4.6. Kiểm thử phân hệ phân tích và dự báo
Mục tiêu: Đánh giá khả năng xử lý dữ liệu, tổng hợp thông tin và hỗ trợ dự báo trong hệ thống quản lý kho nhiều chi nhánh.
Phần này cần được đối chiếu với phạm vi triển khai thực tế của dự án. Hiện chưa có thông tin xác nhận kiến trúc Bronze – Silver – Gold hoặc mô hình dự báo đã được triển khai.
4.6.1. Kiểm tra dữ liệu Bronze – Silver – Gold
Trong kiến trúc dữ liệu nhiều tầng:
	Bronze: Lưu trữ dữ liệu nguồn sau khi thu thập.
	Silver: Dữ liệu được làm sạch và chuẩn hóa.
	Gold: Dữ liệu được tổng hợp, phục vụ báo cáo và phân tích.
Các nội dung cần kiểm tra:
Mã TC	Trường hợp kiểm thử	Kết quả mong đợi
TC39	Kiểm tra dữ liệu Bronze	Dữ liệu nguồn được lưu đầy đủ
TC40	Kiểm tra dữ liệu Silver	Dữ liệu được chuẩn hóa đúng
TC41	Kiểm tra dữ liệu Gold	Dữ liệu tổng hợp chính xác
TC42	Đối chiếu dữ liệu giữa các tầng	Không có sai lệch ngoài quy tắc xử lý
4.6.2. Kiểm tra kết quả tổng hợp
Mục tiêu: Đánh giá độ chính xác của dữ liệu tổng hợp từ các chi nhánh.
Ví dụ, với sản phẩm SP001:
Chi nhánh	Số lượng tồn
HN01	100
DN01	50
HCM01	30
Tổng	180
Kết quả tổng hợp mong đợi:

100+50+30=180
Kiểm tra kết quả báo cáo có khớp với dữ liệu tại từng chi nhánh hay không.
4.6.3. Đánh giá độ chính xác mô hình dự báo
Nếu hệ thống có tích hợp mô hình dự báo nhu cầu hàng hóa, cần kiểm tra mức độ chính xác giữa giá trị dự báo và giá trị thực tế.
Có thể sử dụng chỉ số MAE:

MAE=1ni=1n|Actuali-Predictedi|
Trong đó:
	Actuali: Nhu cầu thực tế.
	Predictedi: Nhu cầu dự báo.
	n: Số lượng mẫu đánh giá.
MAE càng nhỏ thì sai số dự báo trung bình càng thấp.
Chưa có thông tin về thuật toán, dữ liệu huấn luyện hoặc kết quả thực nghiệm của mô hình dự báo trong dự án.
4.6.4. Kiểm tra đề xuất điều chuyển
Nếu hệ thống có chức năng phân tích và đề xuất điều chuyển hàng hóa, cần kiểm tra:
	Chi nhánh có lượng tồn kho thấp.
	Chi nhánh có lượng tồn kho dư thừa.
	Số lượng hàng hóa được đề xuất điều chuyển.
	Tính hợp lý của đề xuất.
	Khả năng đối chiếu với dữ liệu tồn kho thực tế.
Kết quả mong đợi: Đề xuất điều chuyển phù hợp với dữ liệu tồn kho và nhu cầu của các chi nhánh.
4.7. Đánh giá kết quả
4.7.1. Kết quả đạt được
Thông qua quá trình xây dựng và kiểm thử, hệ thống hướng đến việc đáp ứng các yêu cầu quản lý kho hàng nhiều chi nhánh.
Các nội dung đánh giá tập trung vào:
	Khả năng quản lý thông tin sản phẩm và hàng hóa.
	Khả năng thực hiện nghiệp vụ nhập kho, xuất kho.
	Khả năng theo dõi và cập nhật tồn kho.
	Khả năng triển khai nhiều PostgreSQL Database Node tương ứng với các chi nhánh.
	Khả năng xử lý nghiệp vụ điều chuyển hàng hóa giữa các chi nhánh.
	Khả năng ghi nhận sự kiện thông qua MongoDB Event Logging.
Kết quả thực tế cần được bổ sung dựa trên các test case đã thực hiện và minh chứng tương ứng.
4.7.2. Các chức năng hoạt động tốt
Các chức năng được đánh giá dựa trên kết quả kiểm thử thực tế:
Nhóm chức năng	Nội dung đánh giá
Quản lý sản phẩm	Độ chính xác khi thêm, sửa và tra cứu
Nhập kho	Khả năng cập nhật số lượng hàng hóa
Xuất kho	Khả năng kiểm soát số lượng xuất
Tồn kho	Tính chính xác của dữ liệu tồn
Hệ thống phân tán	Khả năng kết nối và hoạt động của các Database Node
Điều chuyển	Tính toàn vẹn dữ liệu tại kho nguồn và kho đích
Event Logging	Khả năng ghi nhận sự kiện nghiệp vụ
Không nên đánh dấu chức năng hoạt động tốt khi chưa có kết quả kiểm thử tương ứng.
4.7.3. Những vấn đề còn tồn tại
Một số vấn đề cần được đánh giá trong quá trình kiểm thử hệ thống:
	Khả năng xử lý khi một Database Node mất kết nối.
	Khả năng duy trì tính nhất quán dữ liệu trong giao dịch liên chi nhánh.
	Khả năng xử lý các yêu cầu điều chuyển đồng thời.
	Khả năng phát hiện và ngăn chặn giao dịch trùng lặp.
	Khả năng phục hồi sau khi xảy ra lỗi trong quá trình điều chuyển.
	Khả năng tổng hợp dữ liệu từ nhiều chi nhánh.
Đây là các vấn đề cần được kiểm chứng, chưa phải các lỗi đã xác nhận tồn tại.
4.7.4. Hạn chế của hệ thống
Bên cạnh các chức năng nghiệp vụ chính, hệ thống quản lý kho phân tán vẫn cần được đánh giá thêm về khả năng mở rộng, tính ổn định và khả năng phục hồi.
Một số hướng đánh giá hạn chế:
	Tính nhất quán dữ liệu: Giao dịch liên quan đến nhiều Database Node có thể phát sinh vấn đề nếu một node gặp lỗi giữa quá trình xử lý.
	Khả năng phục hồi: Cần có cơ chế xử lý khi kết nối đến một chi nhánh bị gián đoạn.
	Hiệu năng: Khi số lượng chi nhánh và dữ liệu tăng lên, việc truy vấn nhiều node có thể làm tăng thời gian xử lý.
	Đồng bộ dữ liệu: Cần đảm bảo dữ liệu trao đổi giữa các chi nhánh không bị trùng lặp hoặc sai lệch.
	Khả năng mở rộng: Khi bổ sung chi nhánh mới, cần có cấu hình và cơ chế kết nối phù hợp.
Các hạn chế trên là những khía cạnh cần đánh giá, không mặc định tất cả đều đã xảy ra trong hệ thống.
 
CHƯƠNG 5. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN
5.1. Kết quả đạt được
Sau quá trình nghiên cứu, phân tích, thiết kế và xây dựng, đề tài "Hệ thống quản lý kho hàng nhiều chi nhánh (Distributed Warehouse Management System)" đã hướng đến việc giải quyết bài toán quản lý hàng hóa tập trung trong môi trường có nhiều chi nhánh hoạt động tại các địa điểm khác nhau. Hệ thống được xây dựng theo định hướng kiến trúc phân tán, cho phép tổ chức dữ liệu theo từng chi nhánh và hỗ trợ trao đổi thông tin phục vụ các nghiệp vụ quản lý kho.
Các kết quả đạt được bao gồm:
Thứ nhất, xây dựng hệ thống quản lý kho nhiều chi nhánh.
Hệ thống được định hướng phục vụ công tác quản lý hàng hóa tại nhiều chi nhánh, bao gồm Hà Nội (HN01), Đà Nẵng (DN01) và Thành phố Hồ Chí Minh (HCM01). Việc tổ chức hệ thống theo mô hình nhiều chi nhánh giúp phân chia phạm vi quản lý dữ liệu, hỗ trợ theo dõi tình hình hàng hóa và tồn kho tại từng địa điểm.
Thứ hai, triển khai kiến trúc cơ sở dữ liệu phân tán.
Hệ thống sử dụng PostgreSQL làm hệ quản trị cơ sở dữ liệu nghiệp vụ, triển khai trên nhiều Database Node tương ứng với các chi nhánh. Cụ thể, ba node HN01, DN01 và HCM01 được tổ chức dưới dạng các Docker Container. Bên cạnh đó, MongoDB được sử dụng cho mục đích Event Logging, hỗ trợ lưu trữ thông tin sự kiện phát sinh trong quá trình vận hành.
Việc sử dụng Docker và Docker Compose giúp tổ chức môi trường triển khai, quản lý các thành phần cơ sở dữ liệu và hỗ trợ quá trình phát triển, kiểm thử hệ thống.
Thứ ba, xây dựng các chức năng quản lý kho.
Hệ thống tập trung vào các nghiệp vụ cơ bản trong hoạt động quản lý kho, bao gồm quản lý sản phẩm, nhập kho, xuất kho, theo dõi tồn kho, quản lý vị trí lưu trữ và cảnh báo tồn kho. Những nghiệp vụ này đóng vai trò quan trọng trong việc hỗ trợ quản lý số lượng hàng hóa, theo dõi biến động tồn kho và kiểm soát hoạt động xuất nhập tại các chi nhánh.
Thứ tư, xây dựng quy trình điều chuyển hàng hóa giữa các chi nhánh.
Nghiệp vụ điều chuyển hàng hóa là một trong những nội dung quan trọng của hệ thống phân tán. Quy trình này hướng đến việc hỗ trợ luân chuyển hàng hóa giữa các chi nhánh khi có nhu cầu bổ sung hoặc cân đối lượng tồn kho. Việc kiểm soát dữ liệu tại kho nguồn và kho đích giúp hạn chế tình trạng sai lệch số lượng hàng hóa trong quá trình điều chuyển.
Thứ năm, tổ chức cơ chế ghi nhận sự kiện hệ thống.
MongoDB được sử dụng để phục vụ Event Logging, giúp lưu trữ các thông tin sự kiện phát sinh trong hệ thống. Đây là cơ sở hỗ trợ việc theo dõi hoạt động, kiểm tra lịch sử xử lý và phục vụ công tác phân tích khi phát sinh sự cố.
Nhìn chung, đề tài đã xác định và xây dựng được nền tảng cho một hệ thống quản lý kho nhiều chi nhánh theo định hướng phân tán, kết hợp giữa các nghiệp vụ quản lý kho và tổ chức dữ liệu trên nhiều Database Node.
5.2. Hạn chế
Bên cạnh những kết quả đạt được, hệ thống vẫn còn một số hạn chế cần tiếp tục nghiên cứu và hoàn thiện nhằm nâng cao tính ổn định, khả năng mở rộng và hiệu quả vận hành.
Thứ nhất, một số chức năng nghiệp vụ cần tiếp tục hoàn thiện.
Các nghiệp vụ quản lý kho có nhiều tình huống phát sinh trong thực tế, đặc biệt là quy trình phê duyệt phiếu nhập, phiếu xuất, xác nhận nhận hàng và xử lý các trường hợp điều chuyển không thành công. Việc hoàn thiện đầy đủ các trạng thái nghiệp vụ và quy tắc xử lý sẽ giúp hệ thống đáp ứng tốt hơn nhu cầu vận hành thực tế.
Thứ hai, cơ chế đồng bộ dữ liệu giữa các chi nhánh cần được đánh giá và hoàn thiện.
Trong môi trường phân tán, dữ liệu được quản lý trên nhiều Database Node nên việc trao đổi và cập nhật thông tin giữa các chi nhánh là một vấn đề quan trọng. Nếu quá trình đồng bộ không được kiểm soát tốt, hệ thống có thể phát sinh dữ liệu trùng lặp, dữ liệu cập nhật chậm hoặc sai lệch thông tin giữa các thành phần.
Do đó, cần tiếp tục nghiên cứu các cơ chế đảm bảo dữ liệu được trao đổi chính xác, hạn chế xử lý trùng lặp và duy trì tính nhất quán trong các giao dịch liên chi nhánh.
Thứ ba, khả năng xử lý lỗi và phục hồi hệ thống còn cần được nâng cao.
Khi một Database Node gặp sự cố hoặc mất kết nối mạng, các nghiệp vụ liên quan đến chi nhánh đó có thể bị gián đoạn. Đặc biệt, đối với giao dịch điều chuyển hàng hóa giữa hai chi nhánh, lỗi xảy ra giữa các bước xử lý có thể ảnh hưởng đến tính toàn vẹn dữ liệu tại kho nguồn và kho đích.
Vì vậy, hệ thống cần tiếp tục hoàn thiện cơ chế phát hiện lỗi, thử lại giao dịch, khôi phục dữ liệu và xử lý các trường hợp giao dịch không hoàn thành.
Thứ tư, khả năng mở rộng và hiệu năng cần được kiểm chứng thêm.
Khi số lượng chi nhánh, sản phẩm và giao dịch tăng lên, khối lượng dữ liệu cần xử lý cũng tăng theo. Điều này có thể ảnh hưởng đến thời gian truy vấn, tốc độ xử lý nghiệp vụ và khả năng tổng hợp dữ liệu từ nhiều chi nhánh. Hệ thống cần được đánh giá thêm trong điều kiện tải lớn và nhiều yêu cầu đồng thời để xác định những thành phần cần tối ưu.
Thứ năm, dữ liệu và mô hình phân tích, dự báo cần được cải thiện.
Đối với các chức năng phân tích và dự báo nhu cầu hàng hóa, chất lượng kết quả phụ thuộc nhiều vào tính đầy đủ, chính xác và liên tục của dữ liệu đầu vào. Nếu dữ liệu lịch sử chưa đủ lớn hoặc có nhiều sai lệch, kết quả dự báo có thể chưa phản ánh chính xác nhu cầu thực tế.
Do đó, cần tiếp tục hoàn thiện quy trình thu thập, chuẩn hóa và tổng hợp dữ liệu trước khi sử dụng cho các hoạt động phân tích và dự báo.
5.3. Hướng phát triển
Trong thời gian tới, hệ thống có thể tiếp tục được mở rộng và cải tiến theo các định hướng sau:
Thứ nhất, mở rộng hệ thống với nhiều chi nhánh hơn.
Tiếp tục phát triển kiến trúc Multi-Node Database nhằm hỗ trợ bổ sung các chi nhánh mới bên cạnh HN01, DN01 và HCM01. Việc mở rộng cần đảm bảo mỗi chi nhánh có thể được cấu hình và kết nối phù hợp, đồng thời dữ liệu được quản lý theo đúng phạm vi nghiệp vụ. Qua đó, hệ thống có thể đáp ứng nhu cầu quản lý kho của các doanh nghiệp có quy mô lớn hơn.
Thứ hai, nâng cao khả năng đồng bộ dữ liệu.
Nghiên cứu và áp dụng các cơ chế đồng bộ dữ liệu phù hợp với kiến trúc phân tán, nhằm giảm độ trễ trao đổi dữ liệu và hạn chế tình trạng trùng lặp. Bên cạnh đó, có thể nghiên cứu các giải pháp như Event-driven Architecture, Change Data Capture (CDC) và Message Queue để hỗ trợ quá trình truyền tải, xử lý và đồng bộ dữ liệu giữa các thành phần.
Thứ ba, cải thiện cơ chế chịu lỗi và phục hồi hệ thống.
Bổ sung các cơ chế phát hiện lỗi kết nối, tự động thử lại khi xảy ra lỗi tạm thời và phục hồi các giao dịch chưa hoàn thành. Đối với nghiệp vụ điều chuyển hàng hóa, có thể nghiên cứu áp dụng Saga Pattern kết hợp với cơ chế Compensation để xử lý các tình huống giao dịch phân tán thất bại, từ đó nâng cao tính toàn vẹn dữ liệu.
Thứ tư, tối ưu hiệu năng hệ thống.
Tiếp tục tối ưu câu truy vấn SQL, xây dựng các chỉ mục phù hợp và cải thiện cách thức truy cập dữ liệu trên các Database Node. Đồng thời, cần đánh giá hiệu năng hệ thống thông qua các bài kiểm thử tải, kiểm thử đồng thời và đo thời gian phản hồi API. Những kết quả này sẽ giúp xác định các điểm nghẽn và đưa ra phương án tối ưu phù hợp.
Thứ năm, cải thiện mô hình phân tích và dự báo nhu cầu hàng hóa.
Tiếp tục nghiên cứu xây dựng quy trình xử lý dữ liệu theo các tầng Bronze, Silver và Gold nhằm hỗ trợ thu thập, làm sạch, chuẩn hóa và tổng hợp dữ liệu từ nhiều chi nhánh. Trên cơ sở dữ liệu đã được xử lý, có thể phát triển các mô hình dự báo nhu cầu hàng hóa dựa trên lịch sử nhập, xuất và tiêu thụ sản phẩm.
Bên cạnh đó, có thể sử dụng các chỉ số đánh giá như MAE và RMSE để đo lường sai số dự báo, từ đó lựa chọn và cải thiện mô hình phù hợp với đặc điểm dữ liệu thực tế.
Thứ sáu, phát triển thêm chức năng quản lý và giám sát hệ thống.
Bổ sung các chức năng hỗ trợ quản trị và giám sát hoạt động của các chi nhánh, bao gồm theo dõi trạng thái Database Node, giám sát kết nối, thống kê tình hình tồn kho và cảnh báo khi phát sinh sự cố. Ngoài ra, có thể phát triển hệ thống báo cáo tổng hợp giúp người quản lý theo dõi tình hình hoạt động của toàn bộ các chi nhánh trên một giao diện thống nhất.
Kết luận chương
Đề tài đã tập trung nghiên cứu và xây dựng hệ thống quản lý kho hàng nhiều chi nhánh theo định hướng kiến trúc cơ sở dữ liệu phân tán. Hệ thống kết hợp các công nghệ như Node.js, Express, React, PostgreSQL, MongoDB và Docker nhằm phục vụ việc quản lý hàng hóa, tổ chức dữ liệu và hỗ trợ hoạt động giữa các chi nhánh.
Thông qua đề tài, nhóm có cơ hội vận dụng kiến thức về phát triển ứng dụng Web, quản trị cơ sở dữ liệu, kiến trúc hệ thống phân tán và xử lý các nghiệp vụ quản lý kho vào một sản phẩm thực tế. Mặc dù vẫn còn những nội dung cần tiếp tục hoàn thiện, hệ thống đã tạo được cơ sở để phát triển thành một giải pháp quản lý kho có khả năng mở rộng, hỗ trợ nhiều chi nhánh và đáp ứng tốt hơn nhu cầu quản lý hàng hóa trong tương lai.


