/** Khai báo đường dẫn ở một nơi để không gõ nhầm chuỗi trong Link. */
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  registerVerify: '/register/verify',
  forgotPassword: '/forgot-password',
  dashboard: '/dashboard',
  cvs: '/cvs',
  interviews: '/interviews',
  interviewNew: '/interviews/new',
  history: '/history',
  questionBank: '/question-bank',
  historyDetail: (id: string) => `/history/${id}`,
  interviewRoom: (id: string) => `/interviews/${id}`,
  devInterviewRoom: '/dev/interview-room',
  profile: '/profile',
  designSystem: '/design-system',
} as const
