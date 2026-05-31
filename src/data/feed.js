// 示例视频流数据。
// isMakeup: true 的视频会在播放时浮出「跟学」按钮。
// fallbackParse: 没配 AI 密钥时用作示例解析，也作为真实解析失败的兜底。
//
// 完整简介结构（真实 AI 解析也产出同样字段，见 server/analyze.js）：
//   name              妆容名称
//   style             场景·风格短标签
//   finalLook         最终妆效描述
//   summary           一句话总览
//   audience          适合人群 { level 化妆水平, skin 肤质, face 脸型, eye 眼型, scene 适用场景 }
//   difficulty        学习难度评级（入门/进阶/高阶）
//   difficultyReason  评为该难度的原因
//   features          妆容特点标签
//   products          化妆品 [{ name, brand, price, note, videoUrl 介绍视频链接 }]
//   tools             工具清单（字符串数组）
//   steps             5-10 个核心步骤 [{ name, desc, start, end }]
//   durationText      视频时长
//   practiceText      预计实际跟学时间
//   keyTips           最值得学习的关键技巧
//   pitfalls          容易出错的避坑提醒（3-5 条）
//   gains             学完能掌握的技能与收获

export const FEED = [
  {
    id: 'v0',
    author: '@我的案例视频',
    desc: '上传的化妆教学案例 example.mp4 ✨',
    tags: '#案例视频 #跟学测试',
    cover: '🎬',
    isMakeup: true,
    videoUrl: 'example.mp4',
    duration: 168,
    fallbackParse: {
      name: '案例妆容（示例解析）',
      style: '教学案例 · 待 AI 解析',
      finalLook: '这是你上传的案例视频的占位简介。配置后端 AI 密钥后，系统会结合视频画面、语音讲解、字幕与操作步骤，自动生成真实的最终妆效描述。',
      summary: '当前显示的是按时长均分的示例内容；接入大模型后会替换为真实解析。',
      audience: {
        level: '接入 AI 后识别',
        skin: '接入 AI 后识别',
        face: '接入 AI 后识别',
        eye: '接入 AI 后识别',
        scene: '接入 AI 后识别'
      },
      difficulty: '进阶',
      difficultyReason: '占位示例。真实难度会综合手法复杂度、步骤数量和耗时由模型评定。',
      features: ['真实案例视频', '竖屏 720×1280', '配密钥后转真实解析'],
      products: [
        { name: '（接入 AI 后自动识别）', brand: '—', price: '—', note: '模型会从画面/字幕中识别产品并补全品牌与价格', videoUrl: '', purchaseUrl: '' }
      ],
      tools: ['（接入 AI 后自动识别）'],
      steps: [
        { name: '准备与底妆', desc: '观察整体上妆顺序，从妆前到底妆的处理。', start: 0, end: 34 },
        { name: '眉眼部分', desc: '眉形与眼妆的画法，注意配色和晕染层次。', start: 34, end: 80 },
        { name: '修容腮红', desc: '面部轮廓修饰与腮红位置。', start: 80, end: 120 },
        { name: '唇妆与定妆', desc: '唇部上色与最后的定妆收尾。', start: 120, end: 168 }
      ],
      durationText: '约 2 分 48 秒',
      practiceText: '预计跟学 15-25 分钟',
      keyTips: ['接入 AI 后，这里会列出本教程最值得学习的关键技巧'],
      pitfalls: ['接入 AI 后，这里会列出 3-5 个容易出错的避坑提醒'],
      gains: ['接入 AI 后，这里会列出学完能掌握的技能与收获']
    }
  },
  {
    id: 'v0a',
    author: '@案例视频 02',
    desc: '上传的化妆教学案例 exp2.mp4 ✨',
    tags: '#案例视频 #跟学测试',
    cover: '🎬',
    isMakeup: true,
    videoUrl: 'exp2.mp4',
    duration: 141,
    fallbackParse: {
      name: '案例妆容 02（示例解析）',
      style: '教学案例 · 待 AI 解析',
      finalLook: '这是 exp2.mp4 的占位简介。配置后端 AI 密钥后会自动生成真实的最终妆效描述、产品清单与分步骤。',
      summary: '当前显示按时长均分的示例步骤；接入大模型后会替换为真实解析。',
      audience: { level: '接入 AI 后识别', skin: '接入 AI 后识别', face: '接入 AI 后识别', eye: '接入 AI 后识别', scene: '接入 AI 后识别' },
      difficulty: '进阶',
      difficultyReason: '占位示例。真实难度会由模型综合手法复杂度评定。',
      features: ['真实案例视频', '竖屏 720×1280', '配密钥后转真实解析'],
      products: [
        { name: '（接入 AI 后自动识别）', brand: '—', price: '—', note: '模型会从画面/字幕中识别产品并补全品牌与价格', videoUrl: '', purchaseUrl: '' }
      ],
      tools: ['（接入 AI 后自动识别）'],
      steps: [
        { name: '准备与底妆', desc: '观察整体上妆顺序，从妆前到底妆的处理。', start: 0, end: 30 },
        { name: '眉眼部分', desc: '眉形与眼妆的画法，注意配色和晕染层次。', start: 30, end: 70 },
        { name: '修容腮红', desc: '面部轮廓修饰与腮红位置。', start: 70, end: 105 },
        { name: '唇妆与定妆', desc: '唇部上色与最后的定妆收尾。', start: 105, end: 141 }
      ],
      durationText: '约 2 分 21 秒',
      practiceText: '预计跟学 12-20 分钟',
      keyTips: ['接入 AI 后，这里会列出本教程最值得学习的关键技巧'],
      pitfalls: ['接入 AI 后，这里会列出 3-5 个容易出错的避坑提醒'],
      gains: ['接入 AI 后，这里会列出学完能掌握的技能与收获']
    }
  },
  {
    id: 'v0b',
    author: '@案例视频 03',
    desc: '上传的化妆教学案例 exp3.mp4 ✨',
    tags: '#案例视频 #跟学测试',
    cover: '🎬',
    isMakeup: true,
    videoUrl: 'exp3.mp4',
    duration: 178,
    fallbackParse: {
      name: '案例妆容 03（示例解析）',
      style: '教学案例 · 待 AI 解析',
      finalLook: '这是 exp3.mp4 的占位简介。配置后端 AI 密钥后会自动生成真实的最终妆效描述、产品清单与分步骤。',
      summary: '当前显示按时长均分的示例步骤；接入大模型后会替换为真实解析。',
      audience: { level: '接入 AI 后识别', skin: '接入 AI 后识别', face: '接入 AI 后识别', eye: '接入 AI 后识别', scene: '接入 AI 后识别' },
      difficulty: '进阶',
      difficultyReason: '占位示例。真实难度会由模型综合手法复杂度评定。',
      features: ['真实案例视频', '竖屏 720×1280', '配密钥后转真实解析'],
      products: [
        { name: '（接入 AI 后自动识别）', brand: '—', price: '—', note: '模型会从画面/字幕中识别产品并补全品牌与价格', videoUrl: '', purchaseUrl: '' }
      ],
      tools: ['（接入 AI 后自动识别）'],
      steps: [
        { name: '准备与底妆', desc: '观察整体上妆顺序，从妆前到底妆的处理。', start: 0, end: 36 },
        { name: '眉眼部分', desc: '眉形与眼妆的画法，注意配色和晕染层次。', start: 36, end: 90 },
        { name: '修容腮红', desc: '面部轮廓修饰与腮红位置。', start: 90, end: 130 },
        { name: '唇妆与定妆', desc: '唇部上色与最后的定妆收尾。', start: 130, end: 178 }
      ],
      durationText: '约 2 分 58 秒',
      practiceText: '预计跟学 15-25 分钟',
      keyTips: ['接入 AI 后，这里会列出本教程最值得学习的关键技巧'],
      pitfalls: ['接入 AI 后，这里会列出 3-5 个容易出错的避坑提醒'],
      gains: ['接入 AI 后，这里会列出学完能掌握的技能与收获']
    }
  },
  {
    id: 'v1',
    author: '@甜酱美妆',
    desc: '三分钟搞定通勤淡颜妆，新手也能学会 💄',
    tags: '#淡颜妆 #新手化妆 #通勤妆',
    cover: '💄',
    isMakeup: true,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: 60,
    fallbackParse: {
      name: '元气通勤淡颜妆',
      style: '日常 · 自然清透',
      finalLook: '整体呈现“伪素颜”的清透裸感：底妆轻薄见皮肤光泽，奶茶色眼影晕染出温柔深邃的眼神，腮红微醺，唇部水润。看起来像天生气色好，而非画了浓妆。',
      summary: '弱化底妆厚重度，用奶茶色系眼影和水光唇打造元气通勤感，适合新手快速上手。',
      audience: {
        level: '零基础 / 新手友好',
        skin: '中性、干性肤质最佳；油皮需加强控油',
        face: '圆脸、鹅蛋脸均适用',
        eye: '内双、单眼皮、双眼皮通用',
        scene: '通勤、上课、日常出街'
      },
      difficulty: '入门',
      difficultyReason: '步骤少、手法简单，无需复杂晕染或眼线技巧，容错率高，新手 20 分钟内可完成。',
      features: ['伪素颜底妆', '奶茶色系眼影', '自然平眉', '水光裸唇'],
      products: [
        { name: '轻薄粉底液', brand: 'NARS 裸光', price: '￥330', note: '02 号自然色，薄涂保留皮肤光泽', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', purchaseUrl: 'https://s.taobao.com/search?q=NARS+%E8%A3%B8%E5%85%89%E7%B2%89%E5%BA%95%E6%B6%B2' },
        { name: '奶茶色眼影盘', brand: 'Colorkey 珂拉琪', price: '￥89', note: '大地奶茶四色，日常百搭', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', purchaseUrl: 'https://s.taobao.com/search?q=Colorkey+%E5%A5%B6%E8%8C%B6%E8%89%B2%E7%9C%BC%E5%BD%B1' },
        { name: '棕色眉笔', brand: 'KissMe', price: '￥69', note: '细芯，适合画自然平眉', videoUrl: '', purchaseUrl: 'https://s.taobao.com/search?q=KissMe+%E6%A3%95%E8%89%B2%E7%9C%89%E7%AC%94' },
        { name: '水润唇釉', brand: '3CE', price: '￥128', note: 'MLBB 豆沙色，水光质地', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', purchaseUrl: 'https://s.taobao.com/search?q=3CE+%E8%B1%86%E6%B2%99%E5%94%87%E9%87%89' }
      ],
      tools: ['美妆蛋', '眼影晕染刷', '螺旋眉刷', '散粉刷'],
      steps: [
        { name: '清透底妆', desc: '少量粉底液由内向外推开，重点遮瑕局部即可，保留皮肤光泽。', start: 0, end: 12 },
        { name: '自然平眉', desc: '顺着眉毛走向轻扫眉粉，眉尾稍稍带过，保持平缓自然。', start: 12, end: 24 },
        { name: '奶茶眼影', desc: '大地奶茶色铺满眼窝，加深眼尾，营造温柔深邃感。', start: 24, end: 38 },
        { name: '腮红修容', desc: '微笑苹果肌位置斜扫腮红，少量修容收紧轮廓。', start: 38, end: 50 },
        { name: '水光裸唇', desc: '豆沙色唇釉点涂唇中晕开，呈现自然水润的咬唇感。', start: 50, end: 60 }
      ],
      durationText: '约 3 分钟',
      practiceText: '预计跟学 15-20 分钟',
      keyTips: [
        '粉底“少量多次”，宁薄勿厚，才是伪素颜的关键',
        '眼影只用大地奶茶色系，过渡自然就不会显脏',
        '唇釉先点唇中再向外抿开，自然有血色'
      ],
      pitfalls: [
        '底妆一次涂太厚 → 卡粉、显假面',
        '眉毛画太深太方 → 破坏淡颜清透感',
        '腮红下手过重 → 显土气，注意少量叠加',
        '忽略妆前保湿 → 干皮卡粉浮粉'
      ],
      gains: [
        '掌握薄透底妆的推开手法',
        '学会奶茶色系眼影的基础晕染',
        '能独立完成一个干净的日常通勤妆'
      ]
    }
  },
  {
    id: 'v2',
    author: '@旅行日记',
    desc: '冰岛极光下的露营夜，太治愈了 🏔️',
    tags: '#旅行 #极光 #治愈',
    cover: '🏔️',
    isMakeup: false,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    duration: 60
  },
  {
    id: 'v3',
    author: '@阿May彩妆课',
    desc: '约会必备！氛围感桃花妆教程，男友都说好看 🌸',
    tags: '#桃花妆 #约会妆 #氛围感',
    cover: '🌸',
    isMakeup: true,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: 60,
    fallbackParse: {
      name: '氛围感桃花妆',
      style: '约会 · 心动桃花',
      finalLook: '粉调贯穿全脸：眼周到颧骨的醉酒红晕配合亮闪卧蚕，眼神无辜又勾人，唇部镜面果冻感，整体是一见心动的桃花氛围。',
      summary: '以粉调为核心，用粉色眼影和卧蚕营造无辜感，配合“醉酒腮红”打造心动桃花氛围。',
      audience: {
        level: '有一定基础 / 进阶',
        skin: '各肤质适用，油皮注意定妆',
        face: '鹅蛋脸、长脸效果好',
        eye: '双眼皮、内双更出效果',
        scene: '约会、聚会、拍照'
      },
      difficulty: '进阶',
      difficultyReason: '涉及粉色晕染的层次控制和卧蚕、腮红的位置把握，画不好易显肿，需要一定手法。',
      features: ['粉调眼妆', '亮闪卧蚕', '醉酒腮红', '镜面果冻唇'],
      products: [
        { name: '粉色系眼影盘', brand: 'Judydoll 橘朵', price: '￥79', note: '哑光+珠光粉调，显色不飞粉', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', purchaseUrl: 'https://s.taobao.com/search?q=Judydoll+%E6%A9%98%E6%9C%B5+%E7%B2%89%E8%89%B2%E7%9C%BC%E5%BD%B1' },
        { name: '珠光卧蚕笔', brand: 'Flortte 花洛莉亚', price: '￥45', note: '细头，点亮卧蚕和眼头', videoUrl: '', purchaseUrl: 'https://s.taobao.com/search?q=Flortte+%E5%8D%A7%E8%9A%95%E7%AC%94' },
        { name: '粉色腮红', brand: 'Canmake', price: '￥75', note: 'PW38 蜜桃粉，醉酒感', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', purchaseUrl: 'https://s.taobao.com/search?q=Canmake+PW38+%E8%85%AE%E7%BA%A2' },
        { name: '镜面唇釉', brand: 'Dior 魅惑', price: '￥280', note: '012 粉色，镜面水光', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', purchaseUrl: 'https://s.taobao.com/search?q=Dior+%E9%AD%85%E6%83%91+012' }
      ],
      tools: ['细节晕染刷', '卧蚕专用细刷', '腮红刷', '唇刷'],
      steps: [
        { name: '奶油底妆', desc: '打造细腻奶油肌，T区轻微提亮，整体保持柔焦哑光。', start: 0, end: 10 },
        { name: '粉调眼影', desc: '浅粉打底，玫粉色加深眼尾并向下三角区晕染。', start: 10, end: 24 },
        { name: '点亮卧蚕', desc: '珠光笔勾勒卧蚕，眼头提亮，放大眼睛的无辜感。', start: 24, end: 36 },
        { name: '醉酒腮红', desc: '粉色腮红从眼下扫向颧骨，制造微醺红晕。', start: 36, end: 48 },
        { name: '镜面果冻唇', desc: '粉色唇釉满涂后中央叠涂高光唇蜜，呈现镜面感。', start: 48, end: 60 }
      ],
      durationText: '约 5 分钟',
      practiceText: '预计跟学 25-35 分钟',
      keyTips: [
        '下眼睑也要带一点粉色，桃花感才连贯',
        '卧蚕只点卧蚕范围，别糊一整条下眼睑',
        '腮红从眼下起扫，位置高一点更显嫩'
      ],
      pitfalls: [
        '粉色眼影晕染过度 → 眼睛显肿像哭过',
        '卧蚕珠光太多 → 显假、油光',
        '腮红位置太低 → 显垮没精神',
        '唇釉叠太厚 → 容易黏腻拔丝'
      ],
      gains: [
        '掌握粉调眼影的分区晕染',
        '学会卧蚕和醉酒腮红的定位',
        '能独立完成有氛围感的约会妆'
      ]
    }
  },
  {
    id: 'v4',
    author: '@美食研究所',
    desc: '深夜放毒：芝士拉丝爆浆汉堡 🍔',
    tags: '#美食 #深夜放毒',
    cover: '🍔',
    isMakeup: false,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    duration: 60
  },
  {
    id: 'v5',
    author: '@Luna彩妆',
    desc: '万圣节这样画绝对全场最酷！暗黑女王妆 🖤',
    tags: '#万圣节 #创意妆 #暗黑系',
    cover: '🖤',
    isMakeup: true,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: 60,
    fallbackParse: {
      name: '暗黑女王万圣妆',
      style: '派对 · 暗黑创意',
      finalLook: '冷调灰紫烟熏配极致挑眉，颧骨刀锋高光强化骨相，哑光深莓唇收尾，整体气场凌厉、攻击性强，是派对吸睛的暗黑造型。',
      summary: '用灰紫烟熏和挑眉塑造凌厉气场，搭配高光和哑光深莓唇，适合万圣节派对。',
      audience: {
        level: '熟练 / 高阶',
        skin: '各肤质，建议先做好妆前打底',
        face: '骨相清晰的脸型更出效果',
        eye: '深邃眼型、欧式双更佳',
        scene: '万圣节、派对、舞台、创意拍摄'
      },
      difficulty: '高阶',
      difficultyReason: '大面积烟熏晕染、挑眉改形和刀锋高光都需要扎实手法，配色和边缘控制难度高。',
      features: ['灰紫烟熏', '凌厉挑眉', '刀锋高光', '哑光深莓唇'],
      products: [
        { name: '冷调烟熏盘', brand: 'NYX', price: '￥159', note: '灰紫哑光，晕染显色', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', purchaseUrl: 'https://s.taobao.com/search?q=NYX+%E7%83%9F%E7%86%8F%E7%9B%98' },
        { name: '黑色眼线胶笔', brand: 'KissMe', price: '￥75', note: '防水不晕，勾勒上扬眼线', videoUrl: '', purchaseUrl: 'https://s.taobao.com/search?q=KissMe+%E7%9C%BC%E7%BA%BF%E8%83%B6%E7%AC%94' },
        { name: '高光盘', brand: 'Anastasia', price: '￥320', note: '强反光，打造刀锋高光', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', purchaseUrl: 'https://s.taobao.com/search?q=Anastasia+%E9%AB%98%E5%85%89%E7%9B%98' },
        { name: '哑光深色口红', brand: 'MAC', price: '￥195', note: 'Sin 深莓色，哑光质地', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', purchaseUrl: 'https://s.taobao.com/search?q=MAC+Sin+%E5%8F%A3%E7%BA%A2' }
      ],
      tools: ['大号晕染刷', '扁头眼线刷', '高光扇形刷', '遮瑕刷（改眉形）'],
      steps: [
        { name: '冷白底妆', desc: '提高底妆白度营造冷感，边缘略带阴影增加立体。', start: 0, end: 12 },
        { name: '凌厉挑眉', desc: '把眉峰拉高拉尖，眉形上扬制造攻击性气场。', start: 12, end: 24 },
        { name: '灰紫烟熏', desc: '灰紫色满眼窝晕染，眼尾大幅外扩并向上勾勒。', start: 24, end: 40 },
        { name: '刀锋高光', desc: '颧骨、鼻梁打上强高光，强化骨相轮廓。', start: 40, end: 50 },
        { name: '哑光深莓唇', desc: '深莓色哑光唇满涂，干净利落收尾。', start: 50, end: 60 }
      ],
      durationText: '约 8 分钟',
      practiceText: '预计跟学 40-60 分钟',
      keyTips: [
        '烟熏先浅后深、少量多次，边缘一定要扫开',
        '挑眉用遮瑕压住原眉尾再重画，形才利落',
        '高光只打骨点，过量会显油'
      ],
      pitfalls: [
        '烟熏一次下太重 → 死黑、脏，难补救',
        '眼尾外扩没收尖 → 显垮不凌厉',
        '高光范围太大 → 满脸油光',
        '深色唇没打底 → 唇纹明显、易显脏'
      ],
      gains: [
        '掌握大面积烟熏的层次晕染',
        '学会挑眉改形和刀锋高光',
        '能完成一个完整的高阶创意妆'
      ]
    }
  }
]
