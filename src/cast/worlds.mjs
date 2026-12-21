// 世界观库：每个故事发生的地方一张卡，包括地点、配色、画风和系列规矩。
// 字段说明见 src/cast/types.ts；来源和 guesses 的约定同 characters.mjs。

/** @type {import("./types").World[]} */
export const WORLDS = [
  {
    id: "fox-forest",
    name: "小狐狸森林",
    setting:
      "一片有草地、池塘、小湖和大树的森林边缘，四季分明：春夏下雨跳水坑，秋天摘红果子，冬天下大雪。小动物们是邻居，彼此串门、帮忙，没有坏人；就算“小偷”，也是饿了、找不到妈妈的小刺猬。故事多发生在白天到睡前，结尾常常落在夜里和星星上。",
    places: [
      { name: "小狐狸的家", look: "大树根下的洞穴，圆圆的门洞朝外，洞顶垂着树根；里面有石头砌的小壁炉、陶罐、装红果子的藤篮、一堆干树叶铺的床。" },
      { name: "草地", look: "开阔的草地，远处是一层层的山和树林，开着小白花和小黄花。" },
      { name: "池塘", look: "长满芦苇和香蒲的小池塘，水面有荷叶，青蛙住在这里。" },
      { name: "小湖", look: "傍晚太阳落进去的湖，天空变成橘子色。" },
      { name: "雪地树林", look: "冬天光秃秃的树，厚厚的积雪，松鼠的树洞。" },
    ],
    palette: [
      { name: "小狐狸的橘红", hex: "#E07A3C" },
      { name: "春夏的嫩绿", hex: "#A9C97E" },
      { name: "秋天的金黄", hex: "#E3B865" },
      { name: "红果子红", hex: "#C9553F" },
      { name: "雪地的灰白", hex: "#E9ECEF" },
      { name: "夜空的深蓝紫", hex: "#3C3F6E" },
    ],
    style:
      "温暖的水彩绘本插画：纸张质感，柔和的水彩晕染加细细的彩铅轮廓线，边缘留白、自然晕开；颜色温暖柔和，不刺眼；动物圆润可爱，表情友善。（系列第一本《小狐狸等天黑》是代码画的剪纸风，之后三本都是水彩，新书用水彩。）",
    recurringCast: ["little-fox", "fox-mom", "小青蛙", "松鼠", "小蜗牛", "小刺猬", "刺猬妈妈", "小蓝鸟", "小兔子", "小鸟", "小蚂蚁", "萤火虫"],
    books: ["fox-waits-for-dark", "rain-splash", "red-berries", "red-scarf"],
    rules: [
      "文字里不写数字：模型数不清篮子里有几个果子。",
      "每一页只画这一页出场的角色，明确写“这一页不要画 XX”。",
      "上一本的东西会在下一本出现：红果子（红果子不见了）→ 红果子茶、红毛线（红围巾）。",
      "结尾不讲道理。",
    ],
    references: [
      { file: "public/library/red-berries/cover.jpg", note: "秋天的草地" },
      { file: "public/library/red-scarf/p11.jpg", note: "小狐狸的家（树根洞穴）内部" },
      { file: "public/library/red-berries/p06.jpg", note: "池塘" },
      { file: "public/library/red-scarf/p02.jpg", note: "冬天的雪地树林" },
    ],
    prompt:
      "地点是小狐狸森林：森林边缘的草地、长着芦苇的小池塘、远处一层层的山。小狐狸的家在大树根下的洞穴里，圆门洞，洞顶垂着树根，里面有石头小壁炉、陶罐和藤篮。",
    guesses: [
      "name: “小狐狸森林”是这次起的名字，书里没有这样叫过",
      "places: 全部从插图里总结；四本书的设计.md 还在仓库外，可能有更完整的地图或设定",
      "palette: hex 是对着插图取的近似值",
    ],
  },
  {
    id: "red-brick-yard",
    name: "红砖大院",
    setting:
      "北方城市里一个老式的红砖家属院：几栋五六层的红砖楼围着一个种着大树的院子。邻居们彼此认识，楼道里有声控灯，阳台上晾着衣服、种着花。日常、温暖、有一点点怀旧，故事都是生活里的小事：等爸爸下班、收被子、包饺子。",
    places: [
      { name: "小满家的阳台", look: "红砖墙，黑色铁栏杆，栏杆上挂着花箱；横着一根晾衣绳，挂着袜子和衣服，有晾衣夹；地上摆着很多盆花和一张小塑料凳。" },
      { name: "楼道", look: "下半截刷绿色墙裙、上半截米黄色的墙，墙皮有些剥落；水磨石地面，铁栏杆扶手的水泥楼梯，头顶一盏光秃秃的声控灯泡；小满家是红色的木门，门口有棕色脚垫。" },
      { name: "小满家客厅", look: "米色的布沙发，木头茶几，落地灯，碎花窗帘，窗台上的绿植；窗外能看见对面红砖楼一扇扇亮着的窗户。" },
      { name: "院子", look: "红砖楼之间的空地，两棵大树之间拉着晾被子的绳子，停着自行车，墙角摆着花盆，有长椅和路灯。" },
    ],
    palette: [
      { name: "红砖色", hex: "#B5553F" },
      { name: "楼道绿墙裙", hex: "#8FAE8B" },
      { name: "米黄色墙", hex: "#EFE3C8" },
      { name: "小满的芥末黄", hex: "#E3B24A" },
      { name: "傍晚的橘子色", hex: "#E9A25A" },
    ],
    style:
      "温暖的水粉/水彩绘本插画：细致的彩铅线稿加水粉质感的上色，暖黄色调，光线柔和；画面里有很多真实的生活细节（晾衣夹、脚垫、鞋柜、暖水壶），人物比例写实偏可爱。",
    recurringCast: ["xiaoman", "xiaoman-mom", "xiaoman-dad", "grandma-wang", "小云", "花猫", "楼上打篮球的大哥哥"],
    books: ["cloud-at-home", "dads-footsteps"],
    rules: [
      "晾衣杆上的晾衣夹是《一朵云住进了我家》留下的线索，新书可以让它继续出现。",
      "爸爸上楼前咳两声，楼道灯就亮。",
      "楼道里谁来了，先用声音写，再用画面揭晓。",
    ],
    references: [
      { file: "public/library/cloud-at-home/cover.jpg", note: "阳台和对面的红砖楼" },
      { file: "public/library/cloud-at-home/p08.jpg", note: "院子" },
      { file: "public/library/dads-footsteps/cover.jpg", note: "楼道和小满家门口" },
      { file: "public/library/dads-footsteps/p07.jpg", note: "客厅，夜里" },
    ],
    prompt:
      "地点是红砖大院：一个老式的红砖家属院，五六层的红砖楼，阳台有黑色铁栏杆、晾衣绳和很多盆花；楼道下半截是绿色墙裙，有声控灯泡和红色木门；院子里有大树、自行车和晾被子的绳子。",
    guesses: [
      "name: “红砖大院”这个名字来自规划，书里只说“小区”和“老式的红砖院子”",
      "setting: “北方城市”是看包饺子、老式红砖楼这些细节推测的",
      "style: stories.tsx 注释说是 gouache look（水粉），用 Nano Banana 3 画的；具体提示词在仓库外的 提示词.md",
    ],
  },
  {
    id: "bear-cabin",
    name: "小熊家",
    setting: "森林里一座温暖的小木屋，熊妈妈和小熊的家。早上，阳光从窗户照进来。",
    places: [
      { name: "小熊的卧室", look: "原木墙和木梁，小木床上铺着彩色拼布被子，床边小木凳、木箱子，圆形编织地毯，白色窗帘。" },
      { name: "厨房", look: "黑色铸铁小炉子，炉子上的水壶，墙上的木架子摆着杯子罐子，圆窗户，小木桌椅。" },
    ],
    palette: [
      { name: "原木色", hex: "#C99A63" },
      { name: "熊妈妈的粉色睡衣", hex: "#EFB3C2" },
    ],
    style: "水彩加彩铅的绘本插画，纸张质感，暖色调，线条清楚圆润，适合 2–3 岁。",
    recurringCast: ["little-bear", "bear-mom"],
    books: ["bear-gets-dressed"],
    references: [
      { file: "public/library/bear-gets-dressed/cover.jpg", note: "卧室" },
      { file: "public/library/bear-gets-dressed/p08.jpg", note: "厨房" },
    ],
    prompt: "地点是小熊家：森林里的小木屋，原木墙和木梁；卧室里有小木床和彩色拼布被子、圆形编织地毯；厨房有黑色铸铁小炉子和圆窗户。",
    guesses: ["全部来自插图；仓库外有 代码绘本样张/角色设定/小熊家.jpg，还没收进来"],
  },
  {
    id: "achoo-bedroom",
    name: "小熊的卧室（阿嚏）",
    setting: "《阿嚏！》里小熊的卧室，夜晚但明亮温暖；小动物朋友们一个一个来到这里。",
    places: [
      { name: "卧室", look: "米色的墙，圆窗户外有月亮和星星，床头柜上的台灯，木头小床和黄色格子被子，地上的玩具小汽车和圆地毯。" },
    ],
    palette: [
      { name: "米色墙", hex: "#F3E4CF" },
      { name: "黄色格子被子", hex: "#F2D77E" },
    ],
    style: "形状简单、轮廓清楚、颜色柔和温暖，水彩加彩铅的质感，表情友善可爱；适合 1–2 岁：主体大而清楚，背景干净。",
    recurringCast: ["achoo-bear", "小兔", "小鸭", "小青蛙", "大象", "小猫"],
    books: ["achoo"],
    references: [{ file: "public/library/achoo/style.jpg", note: "画风样张，就是这间卧室" }],
    prompt:
      "地点是小熊的卧室：米色的墙，圆窗户外有月亮和星星，床头柜上的台灯，木头小床和黄色格子被子，地上的玩具小汽车和圆地毯。夜晚，但画面明亮温暖。",
    guesses: [],
  },
  {
    id: "doudou-bedroom",
    name: "豆豆的房间",
    setting: "关了灯的儿童房，月光从窗户照进来，蓝色的夜。白天熟悉的东西在黑暗里变成奇怪的影子。",
    places: [
      { name: "房间", look: "靠墙的小床，彩色拼布被子，书架上摆着玩具，有图案的窗帘和窗台，墙角的衣帽架挂着红外套和格子围巾，门开着时有一道暖黄的光。" },
    ],
    palette: [
      { name: "夜里的深蓝", hex: "#2F3D66" },
      { name: "手电筒的暖黄光", hex: "#F4D26B" },
    ],
    style: "水彩加彩铅的绘本插画，夜景以深蓝为主，手电筒和门缝的光是暖黄色，人物细腻温柔。",
    recurringCast: ["doudou", "大熊（泰迪熊）", "小花猫", "妈妈"],
    books: ["magic-flashlight"],
    references: [
      { file: "public/library/magic-flashlight/cover.jpg", note: "床和手电筒光" },
      { file: "public/library/magic-flashlight/p12.jpg", note: "房间全景，衣帽架" },
    ],
    prompt: "地点是豆豆的房间：关了灯的儿童房，月光照进来，深蓝色的夜；小床上铺着彩色拼布被子，书架上有玩具，窗前有图案窗帘，墙角的衣帽架挂着红外套。",
    guesses: ["全部来自插图"],
  },
];
