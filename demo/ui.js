const paths = {
  heart:'M20.8 4.8a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21.4l8.8-8.8a5.5 5.5 0 0 0 0-7.8Z',
  upload:'M12 16V3m-5 5 5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  download:'M12 3v13m-5-5 5 5 5-5M3 16v3q0 2 2 2h14q2 0 2-2v-3',
  link:'m9 15 6-6m-5-2 3-3a5 5 0 0 1 7 7l-3 3m-3 3-3 3a5 5 0 0 1-7-7l3-3',
  reset:'M3 4v6h6M3.5 10a9 9 0 1 1 1.4 7',
  split:'M12 2v20M8 5H5Q3 5 3 7v10q0 2 2 2h3m8-14h3q2 0 2 2v10q0 2-2 2h-3',
  shuffle:'M3 6h2q3 0 6 5l2 3q2 4 5 4h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m5-7q1-2 4-2h3m-3-3 3 3-3 3',
  left:'m15 6-6 6 6 6', right:'m9 6 6 6-6 6', close:'m6 6 12 12M6 18 18 6',
  check:'m5 12 4 4 10-10',expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  lock:'M7 10V8a5 5 0 1 1 10 0v2M5 10h14v11H5zM12 14v3',
};
export const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';

export const words = {
  open:['사진 열기','Open photo'],save:['저장하기','Save JPEG'],share:['필터 링크 복사','Copy look link'],
  favorite:['즐겨찾기','Favorite'],prev:['이전 필터','Previous look'],next:['다음 필터','Next look'],
  original:['원본','Original'],compare:['원본 비교','Compare'],expand:['사진 확대 및 축소','Toggle full screen'],
  strength:['필터 강도','Intensity'],stamp:['날짜 표시','Date stamp'],random:['랜덤 필터','Surprise me'],reset:['설정 초기화','Reset settings'],
  collection:['필터 컬렉션','Collection'],all:['전체','All'],camera:['카메라','Cameras'],film:['필름','Film'],phone:['휴대폰','Phones'],favorites:['즐겨찾기','Favorites'],
  back:['이전 목록','Scroll back'],forward:['다음 목록','Scroll forward'],
  empty:['카메라 옆 하트를 눌러 좋아하는 필터를 모아 보세요.','Tap the heart by a camera to add it here.'],
  private:['사진은 이 기기에서만 처리됩니다.','Your photos stay on this device.'],
  sample:['샘플 사진','Sample photo'],grain:['입자 바꾸기','New grain'],code:['코드 보기','View code'],copy:['코드 복사','Copy code'],close:['닫기','Close'],
  processing:['사진 처리 중…','Developing…'],failed:['사진을 처리할 수 없습니다. 다른 이미지를 선택하세요.','Could not process the image. Try another photo.'],
  copied:['필터 설정 링크를 복사했습니다. 사진은 포함되지 않습니다.','Link copied. It shares settings only.'],
  saved:['JPEG 저장을 시작했습니다.','JPEG download started.'],local:['다운로드한 파일에서는 코드 보기로 설정을 복사할 수 있습니다.','Use View code to copy settings in this offline file.'],
  resetDone:['필터 설정을 초기화했습니다.','Settings reset.'],copiedCode:['코드를 복사했습니다.','Code copied.'],
};
