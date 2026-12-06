export const PROFILE = {
  name: 'Fujimiya Amane',
  realName: 'Hoài Nam',
  role: 'Embedded Systems Student',
  tagline:
    'Giống như nhân vật chính cày cuốc qua từng arc thử thách, mỗi dòng code được sửa lỗi và mỗi mối hàn hoàn thiện đều đưa hệ thống tiến thêm một bước tới ngưỡng thức tỉnh. Cứ tiếp tục biên dịch, cứ tiếp tục kiến tạo.',
};

export const SKILLS = [
  {
    id: 'linux',
    label: 'Linux',
    group: 'software',
    blurb:
      'Làm chủ không gian dòng lệnh và kiến trúc nhân hệ điều hành — nơi mọi tiến trình được kiểm soát tận gốc, biến chiếc máy tính thành một cỗ máy tự động hóa chuẩn xác và tự do tuyệt đối.',
  },
  {
    id: 'python',
    label: 'Python',
    group: 'software',
    blurb:
      'Ngôn ngữ của tốc độ và tư duy hệ thống — biến những ý tưởng phức tạp thành công cụ tự động hóa, giao tiếp phần cứng và xử lý dữ liệu chỉ qua vài dòng lệnh tinh gọn.',
  },
  {
    id: 'cpp',
    label: 'C++',
    group: 'software',
    blurb:
      'Chạm tới tầng sâu nhất của phần cứng — nơi từng byte bộ nhớ, từng xung nhịp vi điều khiển được tối ưu đến mức hoàn hảo để đánh thức sức mạnh tiềm ẩn của silicon.',
  },
  {
    id: 'network',
    label: 'Network',
    group: 'software',
    blurb:
      'Dệt nên sợi dây liên kết vô hình giữa các thiết bị — từ cấu hình định tuyến, giao thức truyền tin đến việc đảm bảo từng gói dữ liệu luôn tìm đúng đường về đích an toàn.',
  },
  {
    id: 'soldering',
    label: 'Hàn thiếc',
    group: 'hardware',
    blurb:
      'Sự giao thoa giữa kỹ thuật chính xác và sự kiên nhẫn — biến những linh kiện rời rạc trên bản vẽ thành một khối mạch vật lý liền lạc, bền bỉ dưới ánh thiếc nóng chảy.',
  },
  {
    id: 'mechatronics',
    label: 'Cơ điện tử',
    group: 'hardware',
    blurb:
      'Nơi những dòng code khô khan bước ra thế giới thực — kết nối tư duy điều khiển thông minh với chuyển động cơ khí chính xác để tạo nên những hệ thống biết phản ứng và hành động.',
  },
];

export const SOCIALS = [
  { id: 'facebook', label: 'Facebook', url: 'https://facebook.com/Namtarou' },
  { id: 'tiktok', label: 'TikTok', url: 'https://tiktok.com/@.amanebaka' },
  { id: 'discord', label: 'Discord', url: 'https://discord.com/users/936829238613508226' },
  { id: 'github', label: 'GitHub', url: 'https://github.com/namtarou' },
];

export const PLAYLIST = [
  { title: 'Track 01', src: '/assets/music/track1.mp3' },
  { title: 'No Hands x Lightning Moment x Ký Ức Thuở Bạn Đầu', src: '/assets/music/track2.mp3' },
  { title: '浅浅跳', src: '/assets/music/track3.mp3' },
];

export const THEME = {
  defaultAccent: '#7C8CE8',
  sampleTimes: [0.5, 3, 6.5],
  minLightness: 0.28,
  minSaturation: 0.18,
};
