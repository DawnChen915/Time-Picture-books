// 角色库：每个角色一张卡。书（src/library）、出图脚本（scripts/draw-book.mjs）和定制模板（src/templates）都从这里读。
// 字段说明见 src/cast/types.ts；拼提示词用 src/cast/prompt.mjs。
//
// 来源：各书的文字和 src/library/stories.tsx 里的注释、docs/*-分镜.md、public/library/ 里已经画好的插图。
// 仓库外「代码绘本样张/」里的 设计.md、提示词.md 和 角色设定图 还没有收进来，凡是只能从插图看出来、
// 或者为了补全而编的内容，都写在这张卡的 guesses 里。颜色的 hex 是对着插图取的近似值。

/** @type {import("./types").Character[]} */
export const CHARACTERS = [
  // ——————————————————— 小狐狸森林 ———————————————————
  {
    id: "little-fox",
    name: "小狐狸",
    species: "赤狐（幼崽）",
    role: "小狐狸系列的主角",
    worldId: "fox-forest",
    books: ["fox-waits-for-dark", "rain-splash", "red-berries", "red-scarf"],
    look: {
      body: "小小的、圆润的幼狐，坐着时比蘑菇高一点；尖耳朵、尖嘴巴、黑亮的圆眼睛，脸颊有淡淡的粉色；大大的、蓬松的尾巴，常常卷在身边。",
      colors: [
        { name: "橘红色的毛", hex: "#E07A3C" },
        { name: "白色的胸口、下巴和尾巴尖", hex: "#FBF4EA" },
        { name: "深棕色的四只脚和耳朵尖", hex: "#4A2E22" },
      ],
      outfit: "平时什么都不穿。冬天（《好长好长的红围巾》）系一条妈妈织的、很长很长的红色毛线围巾。",
      props: "装红果子的小藤篮；下雨天举一片大叶子当伞。",
    },
    personality: ["好奇，什么都想问一问", "有耐心，最会等（等天黑、等抓小偷）", "大方，愿意把自己的东西分给朋友", "嘴上说“我还不困”"],
    catchphrases: ["“天黑了吗？”", "“来，分你一截！”", "“不长，不长，刚刚好！”", "“明天，还会下雨吗？”"],
    relations: [
      { who: "fox-mom", note: "妈妈，织红围巾，煮红果子茶" },
      { who: "小青蛙", note: "雨天一起跳水坑的朋友" },
      { who: "松鼠", note: "邻居，腮帮子总是鼓鼓的" },
      { who: "小蜗牛", note: "慢吞吞的朋友" },
      { who: "小刺猬", note: "偷吃红果子的小家伙，后来成了朋友" },
      { who: "小蓝鸟、小兔子", note: "冬天分围巾的朋友" },
    ],
    references: [
      { file: "public/library/rain-splash/cover.jpg", note: "水彩版的标准形象，全身侧面，举着叶子伞" },
      { file: "public/library/red-berries/cover.jpg", note: "四脚着地走路的样子，秋天" },
      { file: "public/library/red-scarf/p01.jpg", note: "和狐狸妈妈在家里，戴红围巾" },
      { file: "public/library/fox-waits-for-dark/cover.jpg", note: "第一本是剪纸风，形状更简单，仅作参考" },
    ],
    prompt:
      "小狐狸：一只小小的、圆润的幼狐，橘红色的毛，白色的胸口、下巴和尾巴尖，四只脚和耳朵尖是深棕色；尖耳朵，黑亮的圆眼睛，脸颊淡淡的粉色；大大的、蓬松的尾巴。表情好奇、友善。",
    guesses: [
      "look.body: 体型和比例是看《哗啦啦，下雨啦》《红果子不见了》的插图总结的，没有设定图",
      "look.colors: hex 是对着插图取的近似值",
      "personality: 根据四本书的情节总结，不是设计稿里写定的",
      "catchphrases: “明天，还会下雨吗？”只在一本书里出现过一次",
    ],
  },
  {
    id: "fox-mom",
    name: "狐狸妈妈",
    aliases: ["妈妈"],
    species: "赤狐（成年）",
    role: "小狐狸的妈妈",
    worldId: "fox-forest",
    books: ["red-scarf"],
    look: {
      body: "比小狐狸大一倍多的成年狐狸，身形修长，坐姿端正，眼神温柔。",
      colors: [
        { name: "橘红色的毛", hex: "#D9733A" },
        { name: "白色的胸口和尾巴尖", hex: "#FBF4EA" },
      ],
      outfit: "什么都不穿。",
      props: "红色毛线团和织针；炉火边的红果子茶。",
    },
    personality: ["温柔", "手巧，会织围巾", "不说教，用问题让小狐狸自己想"],
    catchphrases: ["“围巾是不是织得太长啦？”", "“哎呀，好大一个红雪球！”"],
    relations: [{ who: "little-fox", note: "孩子" }],
    references: [{ file: "public/library/red-scarf/p11.jpg", note: "在家里炉火边，后面坐着的就是狐狸妈妈" }],
    prompt: "狐狸妈妈：一只成年狐狸，比小狐狸大一倍多，身形修长，橘红色的毛，白色的胸口和尾巴尖，眼神温柔，不穿衣服。",
    guesses: ["look: 只在《好长好长的红围巾》里出现，外形全部来自那本书的插图", "personality: 根据一本书推测"],
  },

  // ——————————————————— 红砖大院 ———————————————————
  {
    id: "xiaoman",
    name: "小满",
    species: "人类女孩",
    role: "红砖大院系列的主角",
    worldId: "red-brick-yard",
    books: ["cloud-at-home", "dads-footsteps"],
    look: {
      body: "五六岁的中国小女孩，圆脸，眼睛弯弯的；黑色头发，齐刘海，脑后扎两个短短的小辫子，用红色发圈。",
      colors: [
        { name: "黑色头发", hex: "#2B2422" },
        { name: "芥末黄背带裙", hex: "#E3B24A" },
        { name: "白色短袖 T 恤", hex: "#FAF7F0" },
        { name: "红色帆布鞋", hex: "#C9473F" },
      ],
      outfit: "白色短袖 T 恤，外面一条芥末黄色的背带连衣裙（胸前有口袋），白色短袜，红色帆布鞋。",
      props: "阳台上的晾衣杆和晾衣夹；给爸爸画的画；她的小毯子。",
    },
    personality: ["心软，会照顾比她小的东西（小云、困了的爸爸）", "爱观察，听脚步声就知道是谁", "有主意，认定的事要等到底", "会把道理讲给别人听，但不说教"],
    catchphrases: ["“是爸爸！”", "“不，我要等爸爸。”", "“你好呀。”", "“开心是好事。可下雨之前，要先看看下面有什么呀。”"],
    relations: [
      { who: "xiaoman-mom", note: "妈妈" },
      { who: "xiaoman-dad", note: "爸爸，每次在楼下咳两声叫醒楼道灯" },
      { who: "grandma-wang", note: "邻居王奶奶" },
      { who: "小云", note: "雷雨后掉队的小云，在她家住过一阵" },
      { who: "花猫", note: "楼下的花猫" },
    ],
    references: [
      { file: "public/library/cloud-at-home/cover.jpg", note: "全身正面，阳台，标准服装" },
      { file: "public/library/dads-footsteps/cover.jpg", note: "楼道门口，侧身" },
      { file: "public/library/dads-footsteps/p10.jpg", note: "和爸爸在一起" },
    ],
    prompt:
      "小满：一个五六岁的中国小女孩，圆脸，黑色头发，齐刘海，脑后扎两个短小辫；穿白色短袖 T 恤和芥末黄色的背带连衣裙，白短袜，红色帆布鞋。表情生动，眼睛弯弯的。",
    guesses: [
      "look.body: 年龄“6 岁”来自 stories.tsx 的注释，《爸爸的脚步声》是 3–5 岁的书，画里的小满也像五六岁",
      "look.body: 红色发圈是看插图推测的，比较小，不一定每张都有",
      "look.outfit: 两本书都穿同一套，但没有设定稿确认这是固定服装",
      "personality: 根据两本书的情节总结",
    ],
  },
  {
    id: "xiaoman-mom",
    name: "小满妈妈",
    aliases: ["妈妈"],
    species: "人类",
    role: "小满的妈妈",
    worldId: "red-brick-yard",
    books: ["cloud-at-home", "dads-footsteps"],
    look: {
      body: "三十多岁的中国妈妈，齐肩的黑色短发，温和的脸。",
      colors: [
        { name: "绿色开衫", hex: "#7FA06B" },
        { name: "米白底小碎花围裙", hex: "#F3E6D6" },
        { name: "棕色长裤", hex: "#7A5A44" },
      ],
      outfit: "绿色开衫，米白色小碎花围裙，棕色长裤，室内拖鞋。",
    },
    personality: ["嘴上讲规矩，心里软", "会引导：让小满“仔细听”"],
    catchphrases: ["“……那就先住一天吧。”", "“你仔细听。听见爸爸的脚步声，爸爸就到家啦。”"],
    relations: [{ who: "xiaoman", note: "女儿" }],
    references: [{ file: "public/library/cloud-at-home/p03.jpg", note: "门口，围着围裙" }],
    prompt: "小满妈妈：一位三十多岁的中国妈妈，齐肩黑色短发，穿绿色开衫、米白色小碎花围裙和棕色长裤，表情温和。",
    guesses: ["look: 全部来自插图（两本书里是同一套衣服）"],
  },
  {
    id: "xiaoman-dad",
    name: "小满爸爸",
    aliases: ["爸爸"],
    species: "人类",
    role: "小满的爸爸，上班族",
    worldId: "red-brick-yard",
    books: ["cloud-at-home", "dads-footsteps"],
    look: {
      body: "三十多岁的中国爸爸，短黑发，戴圆框眼镜，笑起来眼睛眯成线。",
      colors: [
        { name: "藏蓝色外套", hex: "#2F3B55" },
        { name: "蓝色牛仔裤", hex: "#4E6A8F" },
      ],
      outfit: "下班时穿藏蓝色外套、浅色 T 恤、蓝色牛仔裤，背黑色双肩包。",
      props: "一袋热乎乎的糖炒栗子。",
    },
    personality: ["累了也惦记小满", "有自己的小习惯：上楼前咳两声"],
    catchphrases: ["“咳、咳。”（叫醒楼道灯）", "“小满最爱吃这个。”"],
    relations: [{ who: "xiaoman", note: "女儿" }],
    references: [{ file: "public/library/dads-footsteps/p10.jpg", note: "下班回家，蹲下抱小满" }],
    prompt: "小满爸爸：一位三十多岁的中国爸爸，短黑发，圆框眼镜，穿藏蓝色外套和蓝色牛仔裤，背黑色双肩包，笑容温和。",
    guesses: ["look: 全部来自《爸爸的脚步声》插图；《一朵云住进了我家》里的样子没有核对"],
  },
  {
    id: "grandma-wang",
    name: "王奶奶",
    species: "人类",
    role: "小满家的邻居",
    worldId: "red-brick-yard",
    books: ["cloud-at-home", "dads-footsteps"],
    look: {
      body: "七十岁左右的老奶奶，花白的短卷发，戴眼镜，笑眯眯的。",
      colors: [
        { name: "枣红色马甲", hex: "#8A3B45" },
        { name: "白色衬衫", hex: "#F6F1E8" },
        { name: "黑色裤子", hex: "#2E2A2A" },
      ],
      outfit: "白色衬衫外面套枣红色马甲，黑裤子，黑布鞋。",
      props: "一大袋菜；晾在院子里的大花被子。",
    },
    personality: ["热心", "嗓门大，爱打招呼"],
    catchphrases: ["“哟，小满又在等爸爸呀？”", "“哎哟，我的被子！”"],
    references: [
      { file: "public/library/dads-footsteps/p02.jpg", note: "楼道里提着菜" },
      { file: "public/library/cloud-at-home/p08.jpg", note: "院子里追被子" },
    ],
    prompt: "王奶奶：一位七十岁左右的老奶奶，花白的短卷发，戴眼镜，穿白衬衫和枣红色马甲、黑裤子，笑眯眯的。",
    guesses: ["look: 全部来自插图"],
  },

  // ——————————————————— 小熊家 ———————————————————
  {
    id: "little-bear",
    name: "小熊",
    species: "棕熊（幼崽）",
    role: "《小熊自己穿衣服》的主角（不是《阿嚏！》里戴红围巾的那只，见 achoo-bear）",
    worldId: "bear-cabin",
    books: ["bear-gets-dressed"],
    look: {
      body: "两三岁小孩那么大的小棕熊，圆脑袋、圆耳朵，浅米色的嘴巴，黑色小鼻子，短短的尾巴。",
      colors: [
        { name: "浅棕色的毛", hex: "#A8713F" },
        { name: "浅米色的口鼻", hex: "#E9CFA6" },
      ],
      outfit: "白色背心和短裤（睡衣）；穿好以后：黄色毛衣、蓝色裤子、绿色毛线帽（带小绒球）、红色袜子、红色鞋子。",
    },
    personality: ["什么都要“我自己来”", "爱笑，笑得直打滚", "会反过来照顾妈妈"],
    catchphrases: ["“我自己穿！”", "“妈妈，你看！我自己穿的！”", "“妈妈，我来帮你穿！”", "“不对，不对！”"],
    relations: [{ who: "bear-mom", note: "妈妈" }],
    references: [
      { file: "public/library/bear-gets-dressed/cover.jpg", note: "穿着背心短裤，和熊妈妈在卧室" },
      { file: "public/library/bear-gets-dressed/p08.jpg", note: "穿好全套衣服的样子" },
    ],
    prompt:
      "小熊：一只两三岁小孩那么大的小棕熊，浅棕色的毛，圆脑袋圆耳朵，浅米色的嘴巴，黑色小鼻子；穿黄色毛衣、蓝色裤子，戴带小绒球的绿色毛线帽，红色鞋子。表情开心、有点得意。",
    guesses: [
      "仓库外有角色设定图 代码绘本样张/角色设定/小熊和熊妈妈.jpg，还没收进来；收进来以后 references 应该换成它",
      "look.outfit: 衣服颜色来自插图",
    ],
  },
  {
    id: "bear-mom",
    name: "熊妈妈",
    aliases: ["妈妈"],
    species: "棕熊（成年）",
    role: "小熊的妈妈",
    worldId: "bear-cabin",
    books: ["bear-gets-dressed"],
    look: {
      body: "高大、圆润的棕熊妈妈，站着有小熊两倍高，笑容很暖。",
      colors: [
        { name: "棕色的毛", hex: "#9A6236" },
        { name: "粉色睡衣", hex: "#EFB3C2" },
      ],
      outfit: "粉色带白色小花的睡衣睡裤，粉色拖鞋。",
    },
    personality: ["耐心", "会陪孩子玩，故意把袜子套在耳朵上"],
    catchphrases: ["“小熊，穿衣服啦。”", "“是套在耳朵上吗？”"],
    relations: [{ who: "little-bear", note: "孩子" }],
    references: [{ file: "public/library/bear-gets-dressed/cover.jpg", note: "右边穿粉色睡衣的就是熊妈妈" }],
    prompt: "熊妈妈：一只高大圆润的棕熊妈妈，棕色的毛，穿粉色带白色小花的睡衣睡裤和粉色拖鞋，笑容温暖。",
    guesses: ["look: 来自插图；设定图 代码绘本样张/角色设定/小熊和熊妈妈.jpg 还没收进来"],
  },
  {
    id: "achoo-bear",
    name: "小熊（阿嚏）",
    aliases: ["小熊"],
    species: "棕熊（幼崽）",
    role: "《阿嚏！》的主角，和《小熊自己穿衣服》的小熊不是同一个",
    worldId: "achoo-bedroom",
    books: ["achoo"],
    look: {
      body: "圆滚滚的小棕熊，浅色的肚子，圆耳朵，形状简单、轮廓清楚，适合 1–2 岁。",
      colors: [
        { name: "棕色的毛", hex: "#9B6238" },
        { name: "浅米色的肚子和口鼻", hex: "#E8C9A0" },
        { name: "红围巾", hex: "#D63B32" },
      ],
      outfit: "总是戴一条小红围巾。",
    },
    personality: ["困了还鼻子痒痒", "和朋友们一起睡"],
    catchphrases: ["“阿——阿——阿嚏！”"],
    relations: [{ who: "小兔、小鸭、小青蛙、大象、小猫", note: "同一张角色设定图里的朋友" }],
    references: [
      { file: "public/library/achoo/characters.jpg", note: "角色设定图（六个角色站成一排），出图时的第一张参考图" },
      { file: "public/library/achoo/style.jpg", note: "画风样张：小熊的卧室" },
    ],
    prompt: "小熊：圆滚滚的小棕熊，浅米色的肚子和口鼻，圆耳朵，总是戴一条小红围巾；形状简单、轮廓清楚，表情友善可爱。",
    guesses: [],
  },

  // ——————————————————— 魔法手电筒 ———————————————————
  {
    id: "doudou",
    name: "豆豆",
    species: "人类孩子",
    role: "《魔法手电筒》的主角",
    worldId: "doudou-bedroom",
    books: ["magic-flashlight"],
    look: {
      body: "三四岁的中国小男孩，圆脸，乱蓬蓬的黑色短发，脸颊红红的。",
      colors: [
        { name: "黑色头发", hex: "#1F1C1E" },
        { name: "浅黄色睡衣（有小图案）", hex: "#EFE7C4" },
        { name: "黄色手电筒", hex: "#E9C23B" },
      ],
      outfit: "浅黄色的长袖睡衣睡裤，上面有淡淡的小图案。",
      props: "一只黄色的手电筒；一只棕色的大泰迪熊（“大熊”）；床上的彩色拼布被子。",
    },
    personality: ["有点怕黑，但愿意自己去照一照", "想象力丰富", "替别人着想：怕衣帽架也怕黑"],
    catchphrases: ["“啪！”", "“哈哈，才不是怪兽！”"],
    relations: [
      { who: "大熊", note: "坐在窗台上的泰迪熊" },
      { who: "小花猫", note: "床底下的橘色虎斑猫" },
      { who: "妈妈", note: "长黑发、穿淡紫色睡衣，在门口叫他“小手电筒大王”" },
    ],
    references: [
      { file: "public/library/magic-flashlight/cover.jpg", note: "坐在床上照手电筒" },
      { file: "public/library/magic-flashlight/p11.jpg", note: "和泰迪熊、门口的妈妈" },
    ],
    prompt:
      "豆豆：一个三四岁的中国小男孩，圆脸，乱蓬蓬的黑色短发，脸颊红红的，穿浅黄色带小图案的长袖睡衣，手里拿着一只黄色手电筒。",
    guesses: [
      "look.body: 性别和年龄是看插图推测的，书里的文字没有说豆豆是男孩还是女孩",
      "relations: 妈妈的外形来自 p11 插图",
    ],
  },
];
