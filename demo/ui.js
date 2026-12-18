const paths = {
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-5.5 5-5.5 15 0 20 5.5-5 5.5-15 0-20Z',
  play:'M8 5v14l12-7zM23 12a11 11 0 1 1-22 0 11 11 0 1 1 22 0',
  copy:'M9 9h12v12H9zM15 6V3H3v12h3',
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

// Translation columns in words and collection follow this order.
export const languages = [
  {code:'ko', label:'한국어'},
  {code:'en', label:'English'},
  {code:'zh-Hans', label:'简体中文'},
  {code:'ja', label:'日本語'},
];

export function languageIndex(...preferences) {
  for (const value of preferences) {
    const base = value?.toLowerCase().split('-')[0];
    const index = languages.findIndex(({code}) => code.split('-')[0] === base);
    if (index >= 0) return index;
  }
  return languages.findIndex(({code}) => code === 'en');
}

export const words = {
  language:['언어 선택','Choose language','选择语言','言語を選択'],
  title:['카메라 스튜디오','Camera Studio','相机工作室','カメラスタジオ'],
  description:['내 사진에 카메라와 필름 16종의 색감을 적용하고 원본과 비교해 보세요. 브라우저에서 저장하고 설정을 공유할 수 있어요.','Try 16 camera and film looks on your own photos. Compare, save and share your settings, right in your browser.','为照片试用 16 款相机和胶片滤镜，在浏览器中对比原图、保存照片或分享滤镜设置。','16種類のカメラやフィルムの色合いを写真でお試しください。ブラウザでオリジナルとの比較、保存、設定の共有ができます。'],
  firstPhone:['iPhone (1세대)','iPhone (1st generation)','iPhone（第一代）','iPhone（初代）'],
  cameraType:['카메라','CAMERA','相机','カメラ'],
  filmType:['필름','FILM','胶片','フィルム'],
  phoneType:['휴대폰','MOBILE','手机','携帯電話'],
  watch:['소개 영상','Watch preview','观看演示','紹介動画'],
  tourTitle:['사진 한 장, 15가지 색감','One photo. 15 looks.','一张照片，15 种风格','1枚の写真、15通りの表情'],
  project:['코드에서도 만나는 filmlook','Build with filmlook','用 filmlook 开发','filmlook で開発する'],
  projectNote:['브라우저와 Node.js에서 실행되는 오픈 소스 사진 필터입니다. 1997년형 Sony Mavica MVC-FD7을 포함한 16가지 색감을 만나보세요.','An open-source photo library for browsers and Node.js. Try 16 looks, including the 1997 Sony Mavica MVC-FD7.','适用于浏览器和 Node.js 的开源照片处理库。试用 16 种风格，包括 1997 年的 Sony Mavica MVC-FD7。','ブラウザと Node.js で使えるオープンソースの写真加工ライブラリです。1997年の Sony Mavica MVC-FD7 を含む16種類の色合いをお試しください。'],
  summary:['영상 내용','Video summary','视频简介','動画の概要'],
  transcript:['X100V, DSC-T1, Nokia 7650, G7 X Mark II, M11 Monochrom의 색감을 차례로 보여줍니다. 원본 비교와 즐겨찾기 사용법에 이어 해안 철길 사진에 적용한 15가지 필터와 원본을 두 장씩 비교합니다.','The preview shows the X100V, DSC-T1, Nokia 7650, G7 X Mark II and M11 Monochrom looks, then the compare slider and favorites. Eight pairs show the original coastal train scene and all 15 looks.','先展示 X100V、DSC-T1、Nokia 7650、G7 X Mark II 和 M11 Monochrom 的色调，再演示如何对比原图和收藏滤镜。最后分八组对比海边列车的原图和 15 种滤镜效果。','X100V、DSC-T1、Nokia 7650、G7 X Mark II、M11 Monochrom の色合いを紹介し、元の写真との比較やお気に入り登録の方法を実演します。最後に海沿いの電車の写真で、元の写真と15種類の仕上がりを2枚ずつ並べて比較します。'],
  installedCopy:['설치 명령어를 복사했습니다.','Install command copied.','已复制安装命令。','インストールコマンドをコピーしました。'],
  open:['사진 열기','Open photo','打开照片','写真を開く'],
  save:['저장하기','Save JPEG','保存照片','保存'],
  share:['필터 링크 복사','Copy look link','复制滤镜链接','フィルターのリンクをコピー'],
  favorite:['즐겨찾기','Favorite','收藏','お気に入り'],
  prev:['이전 필터','Previous look','上一款滤镜','前のフィルター'],
  next:['다음 필터','Next look','下一款滤镜','次のフィルター'],
  original:['원본','Original','原图','元の写真'],
  compare:['원본 비교','Compare','对比原图','元の写真と比較'],
  expand:['사진 확대 및 축소','Toggle full screen','切换全屏','全画面表示を切り替え'],
  strength:['필터 강도','Intensity','滤镜强度','フィルターの強さ'],
  stamp:['날짜 표시','Date stamp','日期水印','日付表示'],
  random:['랜덤 필터','Surprise me','随机滤镜','ランダムに選ぶ'],
  reset:['설정 초기화','Reset settings','重置设置','設定をリセット'],
  collection:['필터 컬렉션','Collection','滤镜库','フィルター一覧'],
  all:['전체','All','全部','すべて'],
  camera:['카메라','Cameras','相机','カメラ'],
  film:['필름','Film','胶片','フィルム'],
  phone:['휴대폰','Phones','手机','携帯'],
  favorites:['즐겨찾기','Favorites','收藏','お気に入り'],
  back:['이전 목록','Scroll back','向左滚动','左にスクロール'],
  forward:['다음 목록','Scroll forward','向右滚动','右にスクロール'],
  empty:['카메라 옆 하트를 눌러 좋아하는 필터를 모아 보세요.','Tap the heart by a camera to add it here.','点击相机旁的爱心，即可在这里收藏喜欢的滤镜。','カメラの横のハートを押すと、ここにお気に入りのフィルターが表示されます。'],
  private:['사진은 이 기기에서만 처리됩니다.','Your photos stay on this device.','照片仅在此设备上处理。','写真はこの端末内でのみ処理されます。'],
  sample:['샘플 사진','Sample photo','示例照片','サンプル写真'],
  grain:['입자 바꾸기','New grain','更换颗粒','粒子を変える'],
  code:['코드 보기','View code','查看代码','コードを見る'],
  copy:['코드 복사','Copy code','复制代码','コードをコピー'],
  close:['닫기','Close','关闭','閉じる'],
  processing:['사진 처리 중…','Developing…','正在处理照片…','写真を処理中…'],
  failed:['사진을 처리할 수 없습니다. 다른 이미지를 선택하세요.','Could not process the image. Try another photo.','无法处理照片，请选择其他图片。','写真を処理できませんでした。別の画像を選んでください。'],
  copied:['필터 설정 링크를 복사했습니다. 사진은 포함되지 않습니다.','Link copied. It shares settings only.','已复制链接。仅分享滤镜设置，不包含照片。','リンクをコピーしました。共有されるのは設定のみで、写真は含まれません。'],
  saved:['JPEG 저장을 시작했습니다.','JPEG download started.','已开始下载 JPEG 图片。','JPEG のダウンロードを開始しました。'],
  resetDone:['필터 설정을 초기화했습니다.','Settings reset.','已重置滤镜设置。','フィルターの設定をリセットしました。'],
  copiedCode:['코드를 복사했습니다.','Code copied.','已复制代码。','コードをコピーしました。'],
};
