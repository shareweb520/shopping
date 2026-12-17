/* 悦购优选 - 公共数据、商品卡片渲染与购物车（localStorage 持久化） */
(function (w) {
    'use strict';

    /* 商品数据：真实商品照片 + 完整详情/规格/卖点/图文内容 */
    var PRODUCTS = [
        {
            id: 'p01', name: '智能手机 Xiaomi 14', cat: '数码电子', price: 3999, old: 4599, img: 'p01.jpg',
            tag: '热销', subtitle: '徕卡光学镜头 · 骁龙旗舰芯 · 2K 高刷屏', brand: 'Xiaomi', sold: 3286, rating: 4.9,
            desc: '骁龙旗舰处理器搭配 2K 高刷新率屏幕，徕卡影像系统记录每一刻精彩，轻薄机身带来舒适握感。',
            highlights: [['⚡', '旗舰性能', '骁龙八核处理器，安兔兔跑分领先'], ['📷', '徕卡影像', '5000 万像素主摄，光学防抖'], ['🔋', '长效续航', '4610mAh 电池 + 90W 快充']],
            detail: ['Xiaomi 14 采用 6.36 英寸 2K 分辨率 AMOLED 柔性屏，支持 120Hz 自适应刷新率与全亮度 DC 调光，户外强光下依旧清晰细腻。机身采用航空级铝合金中框，配合等窄边设计，单手握持轻盈贴合。', '影像方面搭载与徕卡联合调校的 Summilux 光学镜头，5000 万像素主摄配合浮动长焦与超广角，覆盖日常全焦段拍摄需求。内置 4610mAh 硅碳负极电池，支持 90W 有线快充与 50W 无线快充，重度使用也可安心一整天。'],
            specs: [['品牌', 'Xiaomi 小米'], ['型号', 'Xiaomi 14'], ['屏幕尺寸', '6.36 英寸'], ['分辨率', '2K 120Hz AMOLED'], ['处理器', '骁龙旗舰八核'], ['存储组合', '12GB + 256GB'], ['后置主摄', '5000 万像素徕卡'], ['电池容量', '4610mAh / 90W 快充'], ['机身重量', '约 188g'], ['保修政策', '全国联保 1 年']],
            gallery: ['p01.jpg', 'p03.jpg', 'bg_hero3.jpg', 'p02.jpg']
        },
        {
            id: 'p02', name: '无线降噪耳机 Pro', cat: '数码电子', price: 899, old: 1299, img: 'p02.jpg',
            tag: '特惠', subtitle: '40dB 主动降噪 · 30 小时续航 · 蓝牙 5.3', brand: 'SoundCore', sold: 5621, rating: 4.8,
            desc: '主动降噪深度达 40dB，配合 30 小时超长续航与蓝牙 5.3 低延迟，佩戴轻盈长时间聆听也不累。',
            highlights: [['🎧', '深度降噪', '40dB 自适应主动降噪'], ['🔊', 'Hi-Res 音质', '40mm 镀铍振膜单元'], ['✈️', '舒适佩戴', '记忆棉耳罩，久戴不压耳']],
            detail: ['耳机搭载自研降噪芯片，通过前馈 + 反馈双麦克风阵列实时采集环境噪声，最高可降低 40dB 低频噪音，地铁、机舱、开放式办公场景均可获得安静听音环境。支持通透模式，无需摘下耳机即可与人交谈。', '音质上采用 40mm 镀铍振膜动圈单元，获得 Hi-Res Audio 金标认证，低频下潜有力、人声清晰通透。蓝牙 5.3 芯片带来更低延迟与更稳连接，单次充电可连续播放 30 小时，快充 10 分钟即可使用 4 小时。'],
            specs: [['品牌', 'SoundCore'], ['型号', 'Quiet Pro'], ['佩戴方式', '头戴式'], ['降噪深度', '40dB 自适应'], ['发声单元', '40mm 镀铍振膜'], ['蓝牙版本', '5.3'], ['续航时间', '30 小时（降噪开）'], ['充电接口', 'USB-C 快充'], ['产品重量', '约 254g'], ['保修政策', '全国联保 1 年']],
            gallery: ['p02.jpg', 'p01.jpg', 'bg_hero1.jpg', 'p03.jpg']
        },
        {
            id: 'p03', name: '智能运动手表 S8', cat: '数码电子', price: 1299, old: 1599, img: 'p03.jpg',
            tag: '新品', subtitle: '心率血氧监测 · 100+ 运动模式 · AMOLED 高清屏', brand: 'FitWay', sold: 1908, rating: 4.9,
            desc: '全天候心率血氧监测，内置 100+ 运动模式，1.9 英寸 AMOLED 高清屏，运动健康一手掌握。',
            highlights: [['❤️', '健康监测', '24 小时心率 / 血氧 / 睡眠'], ['🏃', '百种运动', '100+ 专业运动模式识别'], ['💧', '防水耐用', '5ATM 游泳级防水']],
            detail: ['S8 采用 1.9 英寸 AMOLED 全面屏，峰值亮度 1000nit，阳光下读数依旧清晰。表体为轻质铝合金，搭配亲肤硅胶表带，整机重量仅 32g，日常佩戴与运动场景都几乎无感。', '内置多通道光学传感器，支持全天候心率、血氧饱和度、压力与睡眠监测，异常心率自动提醒。运动方面覆盖跑步、骑行、游泳、瑜伽等 100 余种模式，配合双频 GPS 精准记录轨迹与配速，5ATM 防水等级可放心佩戴游泳。'],
            specs: [['品牌', 'FitWay'], ['型号', 'Watch S8'], ['屏幕', '1.9 英寸 AMOLED'], ['分辨率', '390 × 450'], ['传感器', '光学心率 / 血氧 / 加速度'], ['运动模式', '100+ 种'], ['防水等级', '5ATM'], ['续航时间', '典型 14 天'], ['表带材质', '亲肤硅胶'], ['保修政策', '全国联保 1 年']],
            gallery: ['p03.jpg', 'bg_hero3.jpg', 'p01.jpg', 'p16.jpg']
        },
        {
            id: 'p04', name: '轻薄笔记本电脑 Air', cat: '数码电子', price: 5299, old: 5999, img: 'p04.jpg',
            tag: '', subtitle: '16G+512G · 2.8K 高分屏 · 仅重 1.3kg', brand: 'NoteBook', sold: 1246, rating: 4.8,
            desc: '16G 内存 + 512G 固态硬盘，2.8K 高分辨率屏幕，仅重 1.3kg，办公学习随身携带无负担。',
            highlights: [['💻', '轻薄便携', '1.3kg 金属机身，薄至 14.9mm'], ['🖥️', '高分好屏', '2.8K 全面屏，100% sRGB'], ['🚀', '高效办公', '16G 内存 + 512G 高速固态']],
            detail: ['整机采用镁铝合金一体成型工艺，A 面细腻喷砂，重量控制在 1.3kg，最薄处仅 14.9mm，通勤背包轻松收纳。配备 14 英寸 2.8K 分辨率 IPS 全面屏，覆盖 100% sRGB 色域，支持 DC 调光与低蓝光认证，长时间码字修图更护眼。', '性能上搭载新一代低功耗处理器，搭配 16GB LPDDR5 内存与 512GB PCIe 固态硬盘，多任务切换、大型文档与轻度剪辑都流畅。70Wh 大容量电池支持 65W PD 快充，接口齐全，扩展无需转接。'],
            specs: [['品牌', 'NoteBook'], ['型号', 'Air 14'], ['屏幕尺寸', '14 英寸'], ['分辨率', '2.8K IPS 全面屏'], ['内存', '16GB LPDDR5'], ['硬盘', '512GB PCIe SSD'], ['电池容量', '70Wh / 65W 快充'], ['机身重量', '约 1.3kg'], ['接口', 'USB-C ×2 / USB-A / HDMI'], ['保修政策', '全国联保 2 年']],
            gallery: ['p04.jpg', 'p01.jpg', 'bg_hero2.jpg', 'p02.jpg']
        },
        {
            id: 'p05', name: '炫彩运动跑鞋', cat: '服饰鞋包', price: 329, old: 499, img: 'p05.jpg',
            tag: '特惠', subtitle: '缓震回弹中底 · 透气网面 · 轻量竞速', brand: 'RunFast', sold: 8732, rating: 4.9,
            desc: '缓震回弹中底搭配透气网面鞋身，单只仅 220g，适合日常跑步、健身与通勤穿搭。',
            highlights: [['🏃', '回弹缓震', '超临界发泡中底，能量回弹 75%'], ['🌬️', '透气轻盈', '飞织网面鞋身，单只 220g'], ['🦶', '稳定支撑', '后跟 TPU 稳定片，防侧翻']],
            detail: ['鞋面采用一体飞织工艺，按足部受力分区编织，前掌透气孔密集排布，长距离奔跑也能保持干爽。中底使用超临界发泡材料，能量回弹率达 75%，落地缓冲柔和、起步推进干脆。', '外底覆盖高耐磨橡胶，重点受力区加厚处理，湿滑路面抓地稳定。后跟内置 TPU 稳定片配合鞋领泡棉填充，有效抑制侧翻、贴合脚踝。提供 36–45 码全尺码，红色主调配流线型鞋身，运动与日常穿搭都出彩。'],
            specs: [['品牌', 'RunFast'], ['货号', 'RF-2026'], ['鞋面材质', '一体飞织网面'], ['中底材质', '超临界发泡'], ['外底材质', '高耐磨橡胶'], ['适用场地', '公路 / 健身房 / 日常'], ['尺码范围', '36 – 45 码'], ['单只重量', '约 220g（42 码）'], ['颜色', '竞速红'], ['退换政策', '七天无理由退换']],
            gallery: ['p05.jpg', 'p06.jpg', 'bg_hero1.jpg', 'p16.jpg']
        },
        {
            id: 'p06', name: '时尚休闲双肩包', cat: '服饰鞋包', price: 189, old: 269, img: 'p06.jpg',
            tag: '', subtitle: '大容量多隔层 · 防泼水面料 · 护脊背负', brand: 'UrbanGo', sold: 4410, rating: 4.7,
            desc: '大容量多隔层设计，防泼水面料，护脊背负系统，通勤、上课、短途出游一包搞定。',
            highlights: [['🎒', '科学收纳', '独立电脑仓 + 6 个功能隔层'], ['💦', '防泼水', '高密度牛津纺，雨天无忧'], ['🛡️', '护脊背负', 'S 型肩带 + 透气背板']],
            detail: ['主仓容量约 22L，内置 15.6 英寸独立电脑仓、平板夹层与钥匙挂袋，前仓设置快取口袋，物品分门别类不翻找。外部采用高密度防泼水牛津纺，配合防刮耐磨底料，日常通勤与短途旅行都耐用。', '背负系统按人体工学设计，S 型加宽肩带分散肩部压力，3D 蜂窝背板形成空气导流槽，久背不闷汗。侧袋可容纳折叠伞与水杯，背部隐藏式防盗袋适合存放证件与手机。'],
            specs: [['品牌', 'UrbanGo'], ['容量', '约 22L'], ['面料', '高密度防泼水牛津纺'], ['电脑仓', '适配 15.6 英寸'], ['隔层数量', '6 个功能隔层'], ['尺寸', '45 × 30 × 16 cm'], ['产品重量', '约 0.72kg'], ['闭合方式', '双向 SBS 拉链'], ['颜色', '深海蓝'], ['退换政策', '七天无理由退换']],
            gallery: ['p06.jpg', 'p05.jpg', 'bg_hero2.jpg', 'p07.jpg']
        },
        {
            id: 'p07', name: '纯棉宽松 T 恤', cat: '服饰鞋包', price: 79, old: 129, img: 'p07.jpg',
            tag: '热销', subtitle: '精梳棉亲肤 · 简约百搭 · 多色可选', brand: 'BasicLab', sold: 12980, rating: 4.8,
            desc: '精梳棉亲肤透气，简约百搭版型，落肩剪裁不挑身材，黑白灰多色可选。',
            highlights: [['🌿', '亲肤面料', '220g 精梳纯棉，柔软透气'], ['👕', '宽松版型', '落肩剪裁，不挑身形'], ['🎨', '多色可选', '黑白灰藏青四色']],
            detail: ['选用 220g 精梳纯棉平纹面料，经过预缩与柔顺处理，触感厚实却不闷热，反复洗涤不易变形起球。领口采用双针本布罗纹，久穿不松垮。', '版型为略宽松的落肩剪裁，肩线下移营造松弛感，衣长覆盖腰线，单穿或作为内搭都合适。提供黑、白、浅灰、藏青四种基础色，S–XXL 全尺码，轻松搭出日常通勤与周末休闲造型。'],
            specs: [['品牌', 'BasicLab'], ['面料成分', '100% 精梳棉'], ['克重', '220g'], ['版型', '宽松落肩'], ['领型', '圆领罗纹'], ['尺码范围', 'S – XXL'], ['可选颜色', '黑 / 白 / 浅灰 / 藏青'], ['洗涤建议', '30℃ 以下机洗'], ['适用季节', '春夏秋'], ['退换政策', '七天无理由退换']],
            gallery: ['p07.jpg', 'p06.jpg', 'bg_hero1.jpg', 'p05.jpg']
        },
        {
            id: 'p08', name: '护眼学习台灯', cat: '家居生活', price: 259, old: 359, img: 'p08.jpg',
            tag: '', subtitle: '国 AA 级照度 · 无频闪防蓝光 · 触控调光', brand: 'LiteHome', sold: 3175, rating: 4.8,
            desc: '国 AA 级照度，无频闪防蓝光，触控无极调光与色温切换，学习办公长时间用眼也舒适。',
            highlights: [['💡', '国 AA 照度', '均匀广角光源，无重影'], ['👀', '无频闪', 'RG0 无蓝光危害认证'], ['🖐️', '触控调光', '5 档亮度 × 3 档色温']],
            detail: ['灯头采用侧发光导光板结构，光线经多层扩散后均匀铺满桌面，中心照度与均匀度均达到国 AA 级标准，书写时几乎不产生手部重影。光源通过 RG0 无蓝光危害认证，搭配恒流驱动实现无可视频闪。', '底座为触控面板，支持 5 档亮度与 3 档色温（暖光 / 混合光 / 冷白光）自由组合，并带 45 分钟休息提醒。灯臂为双转轴铝合金结构，可大角度折叠收纳，桌面占用小。'],
            specs: [['品牌', 'LiteHome'], ['型号', 'Eyesafe A2'], ['照度等级', '国 AA 级'], ['色温范围', '3000K – 6000K'], ['调光方式', '触控 5 档'], ['显色指数', 'Ra ≥ 95'], ['蓝光等级', 'RG0 豁免级'], ['额定功率', '12W'], ['材质', '铝合金 + ABS'], ['保修政策', '全国联保 2 年']],
            gallery: ['p08.jpg', 'p09.jpg', 'bg_hero2.jpg', 'p10.jpg']
        },
        {
            id: 'p09', name: '北欧陶瓷咖啡杯', cat: '家居生活', price: 69, old: 99, img: 'p09.jpg',
            tag: '新品', subtitle: '手工陶瓷釉面 · 350ml · 简约设计', brand: 'Nordic', sold: 2264, rating: 4.9,
            desc: '手工陶瓷温润釉面，350ml 恰到好处容量，简约设计提升餐桌与办公桌的生活格调。',
            highlights: [['☕', '温润釉面', '高温烧制，触感细腻'], ['🔥', '冷热皆宜', '可微波加热、 dishwasher 可用'], ['🤍', '极简造型', '素白配色百搭家居']],
            detail: ['杯体选用高白泥经 1280℃ 高温烧制，釉面致密光滑不易挂渍，唇感圆润。杯壁厚度适中，保温同时不显笨重，握把按亚洲手型设计，端握稳当。', '350ml 容量适合美式、拿铁与茶饮，可微波加热、洗碗机清洗。素白极简造型无多余装饰，无论放在原木餐桌还是办公桌都自然融入，附赠同系列杯垫一枚。'],
            specs: [['品牌', 'Nordic'], ['材质', '高温陶瓷'], ['容量', '350ml'], ['烧制温度', '1280℃'], ['颜色', '素白'], ['尺寸', '口径 8.5cm / 高 9.5cm'], ['适用', '微波 / 洗碗机'], ['配件', '同系列杯垫 ×1'], ['产地', '中国景德镇'], ['退换政策', '七天无理由退换']],
            gallery: ['p09.jpg', 'p14.jpg', 'bg_hero1.jpg', 'p10.jpg']
        },
        {
            id: 'p10', name: '亲肤舒适抱枕', cat: '家居生活', price: 99, old: 149, img: 'p10.jpg',
            tag: '', subtitle: '高弹纤维填充 · 柔软亲肤 · 可拆洗', brand: 'CozyHome', sold: 3980, rating: 4.7,
            desc: '高弹纤维填充饱满回弹，短绒面料柔软亲肤，隐形拉链可拆洗，沙发床头都好搭。',
            highlights: [['🛋️', '饱满回弹', '三维卷曲纤维久用不塌'], ['🌙', '柔软亲肤', 'A 类短绒面料'], ['🧺', '可拆洗', '隐形拉链，外套机洗']],
            detail: ['内芯采用三维卷曲中空纤维，蓬松度高、回弹迅速，久靠不易塌陷结块。外套为 A 类婴幼儿级短绒面料，细腻不起球，秋冬贴近皮肤也温暖柔和。', '侧边隐藏式拉链设计，外套可整体拆下机洗，日常打理省心。45 × 45cm 黄金尺寸，适配沙发、床头、办公椅与飘窗，奶白配色轻松融入各种家居风格。'],
            specs: [['品牌', 'CozyHome'], ['尺寸', '45 × 45 cm'], ['填充物', '三维卷曲中空纤维'], ['面料', 'A 类短绒'], ['结构', '可拆洗外套'], ['拉链', '隐藏式隐形拉链'], ['产品重量', '约 0.55kg'], ['颜色', '奶油白'], ['洗涤建议', '外套 30℃ 机洗'], ['退换政策', '七天无理由退换']],
            gallery: ['p10.jpg', 'p09.jpg', 'bg_hero2.jpg', 'p08.jpg']
        },
        {
            id: 'p11', name: '丝绒雾面口红', cat: '美妆护肤', price: 159, old: 229, img: 'p11.jpg',
            tag: '热销', subtitle: '高显色丝绒质地 · 持久不沾杯 · 多色号', brand: 'Rouge', sold: 6842, rating: 4.9,
            desc: '高显色丝绒雾面质地，一抹上色均匀，添加保湿精油不拔干，多款流行色号随心选。',
            highlights: [['💄', '高显色', '一抹饱和，唇纹隐形'], ['⏳', '持久锁色', '8 小时不沾杯'], ['🌱', '养护成分', '霍霍巴油 + 维 E 保湿']],
            detail: ['膏体采用微细色粉与丝绒成膜技术，轻薄贴合唇部、显色饱满却不厚重，雾面妆效高级不显唇纹。添加霍霍巴籽油与维生素 E，长时间带妆也不易干裂起皮。', '提供豆沙、正红、枫叶、玫瑰等 6 款热门色号，覆盖日常通勤与约会妆容。磁吸管身开合清脆，附赠同色系唇线笔小样，补妆更方便。'],
            specs: [['品牌', 'Rouge'], ['质地', '丝绒雾面'], ['净含量', '3.5g'], ['可选色号', '6 色'], ['持妆时间', '约 8 小时'], ['主要成分', '霍霍巴油 / 维生素 E'], ['适用肤质', '所有肤质'], ['包装', '磁吸管身'], ['保质期', '3 年'], ['退换政策', '未拆封七天无理由']],
            gallery: ['p11.jpg', 'p12.jpg', 'bg_hero2.jpg', 'p10.jpg']
        },
        {
            id: 'p12', name: '水润保湿面霜', cat: '美妆护肤', price: 219, old: 329, img: 'p12.jpg',
            tag: '', subtitle: '玻尿酸深层补水 · 清爽不油腻 · 全天锁水', brand: 'DermaLab', sold: 5127, rating: 4.8,
            desc: '多重分子量玻尿酸深层补水，搭配神经酰胺修护屏障，质地清爽不油腻，全天锁水保湿。',
            highlights: [['💧', '多层补水', '大中小分子玻尿酸复配'], ['🛡️', '屏障修护', '神经酰胺 + 泛醇'], ['🍃', '清爽温和', '无香精酒精，敏感肌可用']],
            detail: ['配方复配大、中、小三种分子量玻尿酸，分别于肌肤表层成膜锁水、角质层浸润与肌底补水，配合神经酰胺与泛醇修护皮脂膜，改善干燥起皮与紧绷感。', '质地为轻盈水凝霜，推开即化不黏腻，早晚均可使用，妆前打底也不搓泥。不添加香精、酒精与致痘成分，经皮肤科测试，敏感肌亦可安心使用。'],
            specs: [['品牌', 'DermaLab'], ['品类', '保湿面霜'], ['净含量', '50g'], ['核心成分', '玻尿酸 / 神经酰胺 / 泛醇'], ['质地', '水凝霜'], ['适用肤质', '干性 / 混合 / 敏感肌'], ['使用时间', '早晚均可'], ['是否含香精', '否'], ['保质期', '3 年（开封 12 个月）'], ['退换政策', '未拆封七天无理由']],
            gallery: ['p12.jpg', 'p11.jpg', 'bg_hero1.jpg', 'p09.jpg']
        },
        {
            id: 'p13', name: '丹东新鲜草莓', cat: '食品生鲜', price: 59, old: 89, img: 'p13.jpg',
            tag: '特惠', subtitle: '当日采摘 · 冷链直达 · 2 斤装', brand: '鲜直达', sold: 9210, rating: 4.9,
            desc: '丹东核心产区当日采摘，冷链直达，果大饱满、香甜多汁，2 斤装家庭分享刚好。',
            highlights: [['🍓', '产地直发', '丹东核心产区当日采摘'], ['❄️', '全程冷链', '泡沫箱 + 冰袋锁鲜'], ['✅', '精挑严选', '单果 25g 以上，坏果包赔']],
            detail: ['草莓来自丹东东港核心产区，昼夜温差大、光照充足，果实糖酸比均衡，入口清甜带淡淡奶香。每日清晨按订单采摘，人工剔除畸形果与次果，单果重量 25g 以上。', '采用食品级泡沫箱 + 冰袋 + 防震果托三重保护，全程冷链运输，多数地区次日可达。收到后请冷藏保存并尽快食用，如有坏果请拍照联系客服，坏一赔一。'],
            specs: [['品牌', '鲜直达'], ['产地', '辽宁丹东东港'], ['品种', '红颜九九草莓'], ['规格', '2 斤装（约 1000g）'], ['单果重量', '≥ 25g'], ['采摘方式', '当日订单当日采摘'], ['配送方式', '全程冷链'], ['保存方式', '0–4℃ 冷藏'], ['建议食用期', '收货后 3 日内'], ['售后', '坏果包赔']],
            gallery: ['p13.jpg', 'p14.jpg', 'bg_hero2.jpg', 'p09.jpg']
        },
        {
            id: 'p14', name: '有机纯牛奶', cat: '食品生鲜', price: 49, old: 69, img: 'p14.jpg',
            tag: '', subtitle: '3.6g 乳蛋白 · 牧场直供 · 250ml×12 盒', brand: '绿牧场', sold: 7643, rating: 4.8,
            desc: '自有有机牧场直供，每 100ml 含 3.6g 优质乳蛋白，250ml×12 盒整箱装，早餐常备。',
            highlights: [['🐄', '有机牧场', '全程可追溯有机认证'], ['🥛', '高蛋白', '3.6g / 100ml 乳蛋白'], ['📦', '整箱装', '250ml × 12 盒']],
            detail: ['奶源来自自有有机牧场，牧草种植、奶牛饲养与加工全程不使用化学合成农药与激素，通过国家有机产品认证，一盒一码可追溯。每 100ml 含 3.6g 乳蛋白与 120mg 原生钙，口感醇厚回甘。', '采用 UHT 超高温瞬时灭菌与无菌灌装，常温可保存 6 个月，方便囤货。250ml 利乐砖包装便于携带，早餐、咖啡拉花、烘焙都适用。'],
            specs: [['品牌', '绿牧场'], ['品类', '有机纯牛奶'], ['乳蛋白', '3.6g / 100ml'], ['原生钙', '120mg / 100ml'], ['规格', '250ml × 12 盒'], ['灭菌方式', 'UHT 超高温瞬时'], ['保质期', '常温 6 个月'], ['储存方式', '常温避光，开封冷藏'], ['认证', '国家有机产品认证'], ['售后', '破损包赔']],
            gallery: ['p14.jpg', 'p13.jpg', 'bg_hero3.jpg', 'p09.jpg']
        },
        {
            id: 'p15', name: '耐磨防滑篮球', cat: '运动户外', price: 139, old: 199, img: 'p15.jpg',
            tag: '', subtitle: 'PU 耐磨表皮 · 深度防滑纹理 · 7 号标准球', brand: 'Hoops', sold: 2874, rating: 4.7,
            desc: 'PU 耐磨表皮搭配深度防滑沟槽，室内外通用 7 号标准球，回弹稳定手感扎实。',
            highlights: [['🏀', '耐磨表皮', '加厚 PU，水泥地也耐用'], ['🤲', '防滑沟槽', '深沟槽设计，控球更稳'], ['⚖️', '标准规格', '7 号球，官方比赛尺寸']],
            detail: ['表皮采用加厚 PU 复合材料，耐磨层经 5000 次摩擦测试，室内木地板与室外水泥地皆可使用。表面十字深沟槽配合细密颗粒，掌心贴合、湿手也不易脱手。', '内胆为高气密丁基橡胶，气压保持时间长，搭配尼龙缠纱层使球体圆度稳定、回弹均匀。7 号标准尺寸与重量，适用于中学生及以上日常训练与比赛，附赠气针与网兜。'],
            specs: [['品牌', 'Hoops'], ['型号', 'Street 7'], ['球体规格', '7 号标准球'], ['表皮材质', '加厚 PU'], ['内胆材质', '丁基橡胶'], ['缠纱', '尼龙缠纱'], ['适用场地', '室内 / 室外通用'], ['周长', '约 75cm'], ['重量', '约 600g'], ['赠品', '气针 ×1 / 网兜 ×1']],
            gallery: ['p15.jpg', 'p16.jpg', 'bg_hero1.jpg', 'p05.jpg']
        },
        {
            id: 'p16', name: '加厚防滑瑜伽垫', cat: '运动户外', price: 119, old: 169, img: 'p16.jpg',
            tag: '新品', subtitle: 'TPE 环保材质 · 双面防滑 · 6mm 加厚缓冲', brand: 'YogaFlow', sold: 2036, rating: 4.8,
            desc: 'TPE 环保材质双面防滑纹理，6mm 加厚缓冲保护关节，附赠绑带与便携收纳袋。',
            highlights: [['🧘', '环保材质', 'TPE 无异味，可回收降解'], ['🔒', '双面防滑', '正反双面波纹抓地'], ['🛡️', '加厚缓冲', '6mm 厚度护膝护腕']],
            detail: ['垫体采用食品级 TPE 发泡材质，不含 PVC 与重金属，开箱无刺鼻气味，可回收降解更环保。6mm 厚度在缓冲与稳定之间取得平衡，跪姿、平板支撑时有效减轻膝腕压力。', '正面为细密防滑波纹，背面为波浪抓地纹路，木地板与瓷砖上都不易位移。183 × 61cm 加长加宽尺寸满足大多数体位需求，附赠绑带与便携收纳袋，居家或带去瑜伽馆都方便。'],
            specs: [['品牌', 'YogaFlow'], ['材质', '食品级 TPE'], ['厚度', '6mm'], ['尺寸', '183 × 61 cm'], ['结构', '双面防滑纹理'], ['产品重量', '约 0.95kg'], ['可选颜色', '暮紫 / 雾蓝 / 豆绿'], ['气味', '无异味'], ['配件', '绑带 / 收纳袋'], ['清洁方式', '湿布擦拭阴干']],
            gallery: ['p16.jpg', 'p15.jpg', 'bg_hero3.jpg', 'p05.jpg']
        }
    ];

    /* 用户评价库：按商品轮换组合，生成 6 条带图评价 */
    var REVIEW_BANK = [
        { user: '清风徐来', star: 5, date: '2026-12-08', text: '实物比图片还好看！{name} 做工很扎实，包装也仔细，没有一点磕碰。下单第二天就到了，物流速度点赞，已经推荐给室友。', append: '追评：用了一周多，越用越满意，没有出现任何问题。', tags: ['做工精细', '物流快'] },
        { user: '小满同学', star: 5, date: '2026-12-05', text: '对比了好几家最后选了这款，{name} 性价比真的高，细节处理到位，客服回复也很耐心，问的几个问题都解释得很清楚。', append: '', tags: ['性价比高', '服务好'] },
        { user: '阿哲_Az', star: 5, date: '2026-12-02', text: '第二次购买了，之前买过同系列的，这次给家里也带一个。{name} 品质一直很稳定，会继续回购。', append: '追评：家人也说好用，准备再入一个送朋友。', tags: ['回购', '品质稳定'] },
        { user: '甜筒不加糖', star: 4, date: '2026-11-28', text: '整体很满意，{name} 和描述一致，颜色没有色差。稍微有点小瑕疵但不影响使用，这个价位已经很能打了。', append: '', tags: ['与描述一致', '无色差'] },
        { user: '林间有风', star: 5, date: '2026-11-24', text: '收到就迫不及待拆开用了，质感超出预期！{name} 拿在手里很有分量，朋友看到都问链接，晒几张实拍图给大家参考。', append: '', tags: ['质感好', '有实拍'] },
        { user: '木木木子', star: 5, date: '2026-11-20', text: '活动价入手很划算，{name} 用起来顺手，说明书写得清楚，新手也能快速上手。店家还送了小赠品，很贴心。', append: '追评：赠品也实用，好评！', tags: ['价格实惠', '赠品贴心'] },
        { user: 'Coco_Chan', star: 4, date: '2026-11-16', text: '挑选了很久才下单，{name} 没让我失望，日常使用完全够用。发货稍微慢了半天，但客服主动说明了情况，可以理解。', append: '', tags: ['日常够用'] },
        { user: '追光的人', star: 5, date: '2026-11-12', text: '正品验证过没问题，{name} 的细节做工对得起这个价格。售后政策也写得很明白，买着放心，五星奉上。', append: '', tags: ['正品保障', '售后放心'] },
        { user: '橘子汽水', star: 5, date: '2026-11-08', text: '给对象买的礼物，对方很喜欢！{name} 包装精致可以直接送人，不用额外再包一次，省了不少事。', append: '追评：对方说用着很顺手，感谢店家。', tags: ['适合送礼', '包装精致'] },
        { user: '北纬三十度', star: 5, date: '2026-11-03', text: '老顾客了，店铺上新就来看看。{name} 延续了一贯的水准，没有翻车，希望多出点新配色。', append: '', tags: ['老顾客', '品质如一'] }
    ];

    function reviewsOf(pid) {
        var idx = parseInt(String(pid).replace(/\D/g, ''), 10) || 1;
        var p = find(pid);
        return [0, 1, 2, 3, 4, 5].map(function (k) {
            var r = REVIEW_BANK[(idx * 3 + k) % REVIEW_BANK.length];
            return {
                user: r.user, star: r.star, date: r.date,
                text: r.text.replace('{name}', p ? p.name : '这件商品'),
                append: r.append, tags: r.tags,
                imgs: k < 3 ? [p ? p.img : 'p01.jpg'] : []
            };
        });
    }

    /* 购物车：localStorage 读写 + 全站实时同步（同页事件 / 跨标签 storage / 轮询兜底） */
    var CART_KEY = 'yg_cart', BCAST_KEY = 'yg_cart_bcast', CART_EVENT = 'yg:cartchange';
    function getCart() {
        try { return JSON.parse(localStorage.getItem(CART_KEY) || '{}'); }
        catch (e) { return {}; }
    }
    function cartRaw() {
        try { return localStorage.getItem(CART_KEY) || '{}'; } catch (e) { return '{}'; }
    }
    var lastCartRaw = cartRaw();

    function cartCount() {
        var c = getCart(), n = 0;
        for (var k in c) n += c[k];
        return n;
    }
    function updateCartCount() {
        Array.prototype.forEach.call(document.querySelectorAll('#cartCount, #cartCountBar'), function (el) {
            el.textContent = cartCount();
        });
    }

    /* 一次变更 → 同步更新角标 + 派发同页事件 + 写广播标记通知其它标签页 */
    function broadcastCart(source) {
        updateCartCount();
        try { localStorage.setItem(BCAST_KEY, Date.now() + '_' + Math.random()); } catch (e) {}
        document.dispatchEvent(new CustomEvent(CART_EVENT, {
            detail: { cart: getCart(), source: source || 'local' }
        }));
    }
    /* 页面模块订阅购物车变更，实现「加入即刷新」 */
    function onCartChange(fn) { document.addEventListener(CART_EVENT, fn); }
    /* 检测到其它标签页/窗口改了购物车时，在本页重放一次广播 */
    function syncExternalCart() {
        var raw = cartRaw();
        if (raw === lastCartRaw) return;
        lastCartRaw = raw;
        broadcastCart('external');
    }
    function saveCart(cart) {
        lastCartRaw = JSON.stringify(cart);
        try { localStorage.setItem(CART_KEY, lastCartRaw); } catch (e) {}
        broadcastCart('local');
    }
    function addToCart(id, qty) {
        var cart = getCart();
        cart[id] = (cart[id] || 0) + (qty || 1);
        saveCart(cart);
    }

    /* 多标签页/多窗口同步：storage 事件为主，focus、可见性切换与定时轮询兜底（兼容 file:// 直接打开） */
    w.addEventListener('storage', function (e) {
        if (e.key === CART_KEY || e.key === BCAST_KEY) syncExternalCart();
        if (e.key === USER_KEY) refreshUserEntry();
    });
    w.addEventListener('focus', syncExternalCart);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) syncExternalCart(); });
    setInterval(syncExternalCart, 1000);

    function find(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }

    /* ---------- 登录态：yg_user（登录页写入；任意输入或留空均可登录） ---------- */
    var USER_KEY = 'yg_user', HIST_KEY = 'yg_history', ORDER_KEY = 'yg_orders';
    function getUser() {
        try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; }
    }
    function setUser(u) {
        try { localStorage.setItem(USER_KEY, JSON.stringify(u)); } catch (e) {}
        refreshUserEntry();
    }
    function logout() {
        try { localStorage.removeItem(USER_KEY); } catch (e) {}
        refreshUserEntry();
    }
    /* 导航栏用户入口：未登录显示“登录”并指向登录页；已登录显示昵称并指向个人中心 */
    function refreshUserEntry() {
        var u = getUser();
        Array.prototype.forEach.call(document.querySelectorAll('[data-user-entry]'), function (a) {
            var txt = a.querySelector('.up-txt');
            if (txt) txt.textContent = u ? (u.nick || '悦购会员') : '登录';
            a.classList.toggle('logged', !!u);
            a.setAttribute('href', u ? 'user.html' : 'login.html?redirect=user.html');
        });
    }

    /* ---------- 历史浏览：yg_history（详情页访问即记录，最多保留 12 条） ---------- */
    function getHistory() {
        try { var h = JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); return Array.isArray(h) ? h : []; }
        catch (e) { return []; }
    }
    function pushHistory(id, t) {
        var list = getHistory().filter(function (x) { return x.id !== id; });
        list.unshift({ id: id, t: t || Date.now() });
        try { localStorage.setItem(HIST_KEY, JSON.stringify(list.slice(0, 12))); } catch (e) {}
    }
    function clearHistory() { try { localStorage.removeItem(HIST_KEY); } catch (e) {} }

    /* ---------- 订单：首次访问写入演示订单，之后的付款/收货/售后等状态变化持久化在 yg_orders ---------- */
    function pad2(n) { return String(n).padStart(2, '0'); }
    function orderNo(ts, seq) {
        var d = new Date(ts);
        return 'YG' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + pad2(seq % 100);
    }
    function orderTime(ts) {
        var d = new Date(ts);
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }
    function seedOrders() {
        var now = Date.now(), H = 3600 * 1000, D = 24 * H;
        var raw = [
            { status: '待付款', ts: now - 3 * H, pay: '未支付', seq: 6,
              items: [['p02', 1]] },
            { status: '待发货', ts: now - 18 * H, pay: '微信支付', seq: 5,
              items: [['p08', 1], ['p09', 2]] },
            { status: '待收货', ts: now - 2 * D - 2 * H, pay: '支付宝', seq: 4,
              items: [['p05', 1], ['p07', 1]],
              trace: ['【杭州市】快件已到达 杭州西湖营业部，快递员正在派送中，请保持电话畅通',
                      '【杭州市】快件已离开 杭州转运中心，发往 杭州西湖营业部',
                      '【上海市】商家已发货，上海青浦仓已揽收'] },
            { status: '待评价', ts: now - 6 * D, pay: '微信支付', seq: 3,
              items: [['p14', 2]],
              trace: ['【杭州市】快件已签收，感谢使用悦购优选，期待您的评价'] },
            { status: '已完成', ts: now - 17 * D, pay: '微信支付', seq: 2,
              items: [['p01', 1]],
              trace: ['【杭州市】快件已签收'] },
            { status: '售后中', ts: now - 4 * D, pay: '支付宝', seq: 1,
              items: [['p11', 1]],
              refund: '色号不喜欢，申请七天无理由退货，等待商家审核',
              trace: ['【杭州市】您的退货申请已提交，商家将在 24 小时内处理'] }
        ];
        return raw.map(function (o) {
            var items = o.items.map(function (it) {
                var p = find(it[0]);
                return { id: p.id, name: p.name, img: p.img, price: p.price, qty: it[1], spec: p.subtitle };
            });
            var total = items.reduce(function (s, x) { return s + x.price * x.qty; }, 0);
            return {
                no: orderNo(o.ts, o.seq), status: o.status, ts: o.ts, items: items, total: total,
                pay: o.pay, addr: '李同学 138****6027 浙江省杭州市西湖区文一西路 969 号',
                trace: o.trace || ['订单已提交，等待商家发货'], refund: o.refund || ''
            };
        });
    }
    function ensureOrders() {
        var raw = null;
        try { raw = localStorage.getItem(ORDER_KEY); } catch (e) {}
        if (raw == null) {
            var seeded = seedOrders();
            try { localStorage.setItem(ORDER_KEY, JSON.stringify(seeded)); } catch (e) {}
            return seeded;
        }
        try { var l = JSON.parse(raw); return Array.isArray(l) ? l : []; } catch (e) { return []; }
    }
    function saveOrders(list) { try { localStorage.setItem(ORDER_KEY, JSON.stringify(list)); } catch (e) {} }
    function pushOrder(o) {
        var list = ensureOrders();
        o.ts = o.ts || Date.now();
        if (!o.no) {
            var exist = list.map(function (x) { return x.no; });
            var seq = list.length + 1, no = orderNo(o.ts, seq);
            while (exist.indexOf(no) >= 0) { seq++; no = orderNo(o.ts, seq); }
            o.no = no;
        }
        o.addr = o.addr || '李同学 138****6027 浙江省杭州市西湖区文一西路 969 号';
        o.pay = o.pay || '微信支付';
        o.trace = o.trace || ['【杭州市】订单已提交，等待商家发货'];
        o.refund = o.refund || '';
        list.unshift(o);
        saveOrders(list);
        return o;
    }
    function resetDemo() {
        try {
            localStorage.removeItem(ORDER_KEY);
            localStorage.removeItem(HIST_KEY);
            localStorage.removeItem('yg_settings');
            localStorage.removeItem('yg_addr_default');
        } catch (e) {}
    }

    /* 轻提示 Toast */
    function toast(msg) {
        var el = document.getElementById('shopToast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'shopToast'; el.className = 'shop-toast';
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(el._timer);
        el._timer = setTimeout(function () { el.classList.remove('show'); }, 1800);
    }

    /* 商品卡片 HTML（新 UI：角标 + 真实商品图 + 销量 + 圆形加购按钮） */
    function cardHtml(p, extraClass) {
        var pct = Math.round(p.price / p.old * 10);
        return '<div class="col-6 col-md-4 col-lg-3 ' + (extraClass || '') + '">' +
            '<div class="card product-card h-100">' +
            '<span class="badge-tag ' + (p.tag === '新品' ? 'tag-new' : p.tag === '热销' ? 'tag-hot' : 'tag-sale') + '">' + (p.tag || '优选') + '</span>' +
            '<a href="detail.html?id=' + p.id + '" class="card-img-link"><img src="images/' + p.img + '" class="card-img-top" alt="' + p.name + '"></a>' +
            '<div class="card-body d-flex flex-column">' +
            '<a href="detail.html?id=' + p.id + '" class="text-decoration-none text-dark"><h6 class="card-title mb-1">' + p.name + '</h6></a>' +
            '<div class="card-sub mb-2">' + p.subtitle + '</div>' +
            '<div class="mt-auto">' +
            '<div class="d-flex align-items-end gap-2 mb-2">' +
            '<span class="price">¥' + p.price + '</span><del class="old-price">¥' + p.old + '</del>' +
            '</div>' +
            '<div class="d-flex align-items-center justify-content-between">' +
            '<span class="sold-text">已售 ' + (p.sold > 9999 ? (p.sold / 10000).toFixed(1) + '万' : p.sold) + ' · ' + pct + '折</span>' +
            '<button class="add-cart" data-id="' + p.id + '" aria-label="加入购物车">🛒</button>' +
            '</div></div></div></div></div>';
    }

    function renderGrid(selector, list, animate) {
        var box = document.querySelector(selector);
        if (!box) return;
        var anim = animate ? ' animate__animated animate__fadeInUp' : '';
        box.innerHTML = list.map(function (p, i) {
            return cardHtml(p, anim).replace('animate__fadeInUp', 'animate__fadeInUp animate__delay-' + (i % 5) + 's');
        }).join('');
    }

    /* 绑定加入购物车事件（事件委托） */
    function bindAddCart() {
        document.addEventListener('click', function (e) {
            var btn = e.target.closest('.add-cart');
            if (!btn) return;
            e.preventDefault();
            addToCart(btn.getAttribute('data-id'), 1);
            var old = btn.textContent;
            btn.textContent = '✓';
            btn.classList.add('added');
            toast('已加入购物车');
            setTimeout(function () { btn.textContent = old; btn.classList.remove('added'); }, 1200);
        });
    }

    /* 自检面板工具 */
    function renderTest(title, checks) {
        var el = document.getElementById('testStatus');
        if (!el) return;
        var passed = checks.filter(function (c) { return c[1]; }).length;
        el.hidden = false;
        el.className = 'test-panel';
        el.innerHTML = '<strong>' + title + ' ' + passed + '/' + checks.length + (passed === checks.length ? ' 通过' : ' 未通过') + '</strong>' +
            '<div style="font-size:12px;line-height:1.6">' + checks.map(function (c) {
                return (c[1] ? '✅ ' : '❌ ') + c[0];
            }).join('<br>') + '</div>';
        el.setAttribute('data-detail', checks.map(function (c) { return c[0] + '=' + c[1]; }).join(' | '));
    }

    w.Shop = {
        PRODUCTS: PRODUCTS, REVIEW_BANK: REVIEW_BANK, reviewsOf: reviewsOf,
        getCart: getCart, saveCart: saveCart, addToCart: addToCart,
        cartCount: cartCount, updateCartCount: updateCartCount,
        onCartChange: onCartChange, broadcastCart: broadcastCart,
        cardHtml: cardHtml, renderGrid: renderGrid, toast: toast,
        bindAddCart: bindAddCart, renderTest: renderTest, find: find,
        getUser: getUser, setUser: setUser, logout: logout, refreshUserEntry: refreshUserEntry,
        getHistory: getHistory, pushHistory: pushHistory, clearHistory: clearHistory,
        getOrders: ensureOrders, saveOrders: saveOrders, pushOrder: pushOrder,
        orderTime: orderTime, orderNo: orderNo, resetDemo: resetDemo
    };
    document.addEventListener('DOMContentLoaded', function () {
        updateCartCount();
        bindAddCart();
        refreshUserEntry();
    });
})(window);
