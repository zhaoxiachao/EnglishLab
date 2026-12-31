# Vowel Bench · 音源记录

## 课标基础词库（2026-12-31）

- 范围：[教育部《义务教育英语课程标准（2022 年版）》附录 3](https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020220420582349487953.pdf#page=105)。主表为书中第 98–128 页（PDF 第 105–135 页）。辅助使用 [课标文字转录](https://github.com/flyboat403/k12-skills/tree/main/k12-lesson-differentiation/references/curriculum/fulltext)，对照原件补页、拆分误连行，合并跨行词条，以星号与二级独立表交叉校验分级。小学 505，初中新增 1095。`a / an` 等按课标一行一条，月份、星期等另列表不计入。`miss` 和 `Miss` 不合并。
- `basic-data.js` 为主词、课标变体、阶段、原件 PDF 页码与辅助学习数据。中文常用义和词性为学习注释，不是课标原文；英式参考音标沿用已有词条，新增部分参考 [ECDICT](https://github.com/skywind3000/ECDICT) 转写并作校订。音标以主词为准，不逐一标注括号内变体。词典 MIT 许可与每条新增录音的来源、署名和许可见 [basic-sources.html](./basic-sources.html)。
- 当前 1444 个词条可离线播放（小学 477、初中新增 967），共 1443 个不同音频文件。`audio/basic/` 新增 1031 个文件；其余复用已有原声。`Miss` 和 `miss` 同音，`may` 与 `May` 同音但分词义展示。未找到可靠音源、许可未核实或读法存疑的 156 个条目保留文字，连播跳过。音频已批量解码检查，未逐条人工听审。
- `basic.js` 实现阶段、分组、搜索和本地掌握状态。浏览器使用 `englishlab-basic-v1` 记录掌握情况与上次未筛选的学习位置，不上传。

## 关联单词与词对（2026-12-31）

- 在音标页选择 A 或 B，点卡片中的「关联单词」。48 组共 931 条关联，542 个不同的词（含词形变化与专名），每组 16–20 个。教材式英音用于归类，不是录音逐字转写，也不是官方词频排名或课标分级。
- 点击单词只试听一次，点 ↻ 按设置跟读；「打乱顺序」后按「连续播放」即为随机播放。勾选「循环」后，可对单个词、词对或当前筛选列表循环练习。音标和单词次数独立；跟读间隔与速度沿用上方控制台。没有独立示范的四组辅音组合只读整词，不拼接声音。
- 「词对辨音」按教材式音标匹配仅有一个音素不同的词；没有匹配时不凑词对。「隐藏音标」「隐藏中文」可分别切换，再逐词查看答案。收藏只写入当前浏览器本地存储，不跨浏览器同步，换目录或清理浏览器数据后可能不可见。
- 136 个教材例词来自人教社七上 Starter Unit 2、3 及 Unit 1–7 的 Pronunciation 1，包括原有的 44 个例词和新增的 92 个例词。按分组顺序与静音边界切分，未逐词人工听审。人教社素材仅供个人本地学习。
- 另 406 条真人录音来自 [Wikimedia Commons](https://commons.wikimedia.org/) 及 [Yojik 收录的 Shtooka、WimsEdu 和 Wikimedia 词包](https://fsi-languages.yojik.eu/audiocollections/audiocollections.html#eng-balm-emmanuel)，已转换为单声道 MP3 并限制峰值。逐词作者、音源、原始文件和许可见 [单词录音出处](./word-sources.html)，点击词旁标签可跳到对应条目。CC BY-SA 录音的转制版本沿用各自许可，不代表整套课本或项目可按该许可分发。
- 音源标签区分教材、英音、美音、澳音；「英语」表示来源没有明确标注地区。/ɪə/、/eə/、/ʊə/ 等按传统英式标注，遇到美音带 r 或现代读法不同，请先听教材词，再作口音对照。
- `vocabulary.js` 保存单词、拼写位置、分组和词对，`audio/words/` 保存新增的 498 条录音。移动文件夹时请整体复制。

## 人教社｜七年级上册（2026-12-30）

来源：[人民教育出版社七上录音目录](https://www.pep.com.cn/zslth/yyptzy/czyy/7s/)；编排核对：[七上教材文字版](https://easethework.com/book/RJG7Sbook.html)。人教社原声仅作本地个人学习，不适用下方美式音源的许可。不要将音频随网页公开分发。

| 录音 | 截取内容（按录音顺序） |
|---|---|
| [Starter Unit 1 · Pronunciation 1](https://www.pep.com.cn/yyszptzy/7s-04-Starter-Unit-1-Pronunciation-1.mp3) | A–Z 字母名，Z 另有第二种读法。27 组 × 2 条 = 54 条。 |
| [Unit 1](https://www.pep.com.cn/yyptypzj/7s25U1PR1.mp3) | iː ɪ e æ |
| [Unit 2](https://www.pep.com.cn/yyptypzj/7s32U2PR1.mp3) | ɜː ə ʌ ɑː |
| [Unit 3](https://www.pep.com.cn/yyptypzj/7s40U3PR1.mp3) | ɔː ɒ uː ʊ |
| [Unit 4](https://www.pep.com.cn/yyptypzj/7s47U4PR1.mp3) | eɪ aɪ ɔɪ əʊ aʊ ɪə eə ʊə |
| [Unit 5](https://www.pep.com.cn/yyptypzj/7s54U5PR1.mp3) | p b t d k ɡ f v |
| [Unit 6](https://www.pep.com.cn/yyptypzj/7s62U6PR1.mp3) | s z ʃ ʒ tʃ dʒ θ ð |
| [Unit 7](https://www.pep.com.cn/yyptypzj/7s70U7PR1.mp3) | h r l m n ŋ w j |

- `audio/pep/`：每个单音保留两次独立示范（`-a.wav`、`-b.wav`）和一个独立例词（`-word.wav`）。两次示范是原轨的先后次序，不是口音标签。字母文件以 `letter-` 开头。共 186 条 WAV。
- `audio/pep/manifest.js`：原始链接、分组、例词、切片起止秒数和增益。使用普通脚本加载，双击 HTML 即可离线使用。页面上的原轨时间链接可打开整段官方录音。
- 分段依据：用停顿找边界，以更低阈值保留弱音和收尾，按每组的“单音两遍、每个例词两遍”与教材顺序对齐；用共振峰与高频能量辅助核对。首尾留白，原速，轻微淡入淡出，按有效语音调节增益并限制峰值。未逐条人工听审，如发现错位请按原轨复核。
- 核查范围：人教社七上 24 条、七下 18 条、八上 16 条 Pronunciation 录音的分段结构及教材编排。未确认独立的 /ts/、/dz/、/tr/、/dr/ 录音，保留练习提示，不拼接替代。

## 美式音源与原版试听小样

本地页面使用的是 `American English Sounds` 提供的美式英语发音练习音频，页面版权说明标注为 **CC BY-NC-SA 4.0 International**。本地保存只用于个人非商业学习；如向他人分发或改编，应遵守原许可条款并保留署名、非商业和相同方式共享要求。

| 本地文件 | 内容 | 原始页面 |
|---|---|---|
| `audio/vowel-iy.mp3` | `/i/` 单音示范；原站记作 `/iy/` | https://americanenglishsounds.net/vowels/iy/ |
| `audio/vowel-i.mp3` | `/ɪ/` 单音示范；原站记作 `/i/` | https://americanenglishsounds.net/vowels/i-2/ |
| `audio/vowel-contrast.mp3` | `/i/` 与 `/ɪ/` 交替对比 | https://americanenglishsounds.net/vowels/iy/ |
| `audio/word-contrast.mp3` | `beat / bit` 词对对比 | https://americanenglishsounds.net/vowels/iy/ |

## 其他音标已下载

`audio/american-english-sounds/` 目录现有 40 条核心示范音频，覆盖 17 个元音/双元音和 23 个辅音。文件名是便于 Windows 使用的英文标签；完整的音频直链、课程页和下载状态记录在 `audio/american-english-sounds/manifest.json`。

元音标签对应关系：`i=/i/`、`ih=/ɪ/`、`ay=/eɪ/`、`eh=/ɛ/`、`ae=/æ/`、`uh=/ʌ/`、`er=/ɝ/`、`schwa=/ə/`、`schwa-r=/ɚ/`、`ah=/ɑ/`、`uw=/u/`、`uu=/ʊ/`、`ow=/oʊ/`、`aw=/ɔ/`、`ai=/aɪ/`、`au=/aʊ/`、`oi=/ɔɪ/`。

辅音标签对应关系：`th-voiceless=/θ/`、`th-voiced=/ð/`、`ng=/ŋ/`，其余标签按文件名直读。`r` 采用美式英语的 rhotic /ɹ/ 目标。

## 重要说明

- 这批音频来自同一套教学资源，适合先试听音色和教学节奏。
- 当前本地小样使用的是 `beat / bit`，没有把它冒充成 `sheep / ship`。
- Wikimedia Commons 上的 `En-us-sheep.ogg` 和 `En-us-ship.ogg` 页面显示有开放许可，但本次重试下载时连接被远端重置，未复制进本地页面。
- 页面不使用系统 TTS。当前版本新增「我来跟读」：打开窗口不会开启麦克风，只有选择「直接录音」「重新录音」或「听原声 → 自动录音」后才申请权限。录音默认临时使用，点击保存后写入当前浏览器的 IndexedDB，不上传。关闭弹窗、离开页面或成功重录会清除未保存的录音。切到后台会中止正在进行的录音。
- 页面中的发音说明和练习结构是本地原创编排；音频版权归原作者或原站声明的权利人所有。

## 试听方式

双击 `index.html`，用 Edge 打开。默认是人教社示范一，点音标或切到字母页试听。用 A、B 按钮选择对比位置，“播放一轮”按设定轮数交替播放两项。下方“原版三段跟读”保留美式 /i/、/ɪ/ 和 beat / bit。默认原速、3 轮、间隔 3 秒。

美式旧录音中存在例词、重读和辅音组合练习，不都属于孤立音素。页面按类型标注，教材暂无同名对应项的不强行匹配。`j.mp3` 对应 /dʒ/ 而不是 /j/，`schwa-r.mp3` 在说明区单列为 /ɚ/，`sound.mp3` 与 `ih.mp3` 相同。
