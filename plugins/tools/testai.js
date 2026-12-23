import * as lib from '@rexxhayanasi/elaina-baileys'

const IMG = 'https://picsum.photos/id/10/600/400'
const IMG2 = 'https://picsum.photos/id/20/600/400'
const VIDEO = 'https://www.w3schools.com/html/mov_bbb.mp4'
const URL = 'https://github.com'
const PDF = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'

const rich = (name, fill, sendOptions = {}) => async (conn, m) => {
    const r = new lib.AIRich(conn)
    r.addText(`🧪 ${name}`)
    await fill(r)
    await r.send(m.chat, { quoted: m, ...sendOptions })
}

const section = (name, make) => rich(name, r => r.addSection(make(), { text: name }))

const sub = (name, make) => rich(name, r => r.addSubmessage(make()), { includesUnifiedResponse: false })

const tests = {
    text: rich('text', r => r.addText(`[رابط](${URL})`)),
    foatext: rich('foatext', r => r.addFOAText('نص FOA')),
    code: rich('code', r => r.addCode('javascript', 'const x = 5\nconsole.log("hi", x) // تعليق')),
    table: rich('table', r => r.addTable([['الأمر', 'الوظيفة'], ['.menu', 'القائمة']])),
    map: rich('map', r => r.addMap([{ latitude: 30.0444, longitude: 31.2357, title: 'القاهرة', body: 'تجربة' }])),
    source: rich('source', r => r.addSource([{ title: 'GitHub', url: URL, favicon: IMG2 }])),
    reels: rich('reels', r => r.addReels([{ title: 'تجربة', profileIconUrl: IMG2, thumbnailUrl: IMG, videoUrl: VIDEO }])),
    image: rich('image', r => r.addImage(IMG)),
    grid: rich('grid', r => r.addImage([IMG, IMG2])),
    video: rich('video', r => r.addVideo(VIDEO)),
    product: rich('product', r => r.addProduct({ title: 'منتج', brand: 'Test', price: '100 EGP', url: URL, image: IMG, icon: IMG2 })),
    post: rich('post', r => r.addPost({ title: 'منشور', username: 'test', caption: 'تجربة', thumbnail: IMG, profile: IMG2, url: URL })),
    metadata: rich('metadata', r => r.addMetadata('نص metadata')),
    tip: rich('tip', r => r.addTip('نصيحة')),
    suggest: rich('suggest', r => r.addSuggest(['.menu', '.richfull'])),
    widget: rich('widget', r => r.addWidget({ title: 'ويدجت', actions: [{ label: 'زرار', id: '.menu' }] })),
    footeraction: rich('footeraction', r => r.addFooterAction({ text: 'افتح', url: URL })),

    // ===== sections
    divider: section('divider', () => lib.dividerSection()),
    spacer: section('spacer', () => lib.spacerSection({ spacing: 24 })),
    imagesection: section('imagesection', () => lib.imageSection(IMG)),
    task: section('task', () => lib.taskSection({ taskId: 1, title: 'مهمة', subtitle: 'شغالة', status: lib.TaskStatus.RUNNING })),
    latexsection: section('latexsection', () => lib.latexSection('E = mc^2')),
    thinking: section('thinking', () => lib.thinkingSection('بفكر...')),
    progress: section('progress', () => lib.progressSection('جاري التنفيذ')),
    mapsection: section('mapsection', () => lib.mapSection({ items: [lib.placeItem({ id: 1, name: 'القاهرة', latitude: 30.0444, longitude: 31.2357 })] })),
    timestamp: section('timestamp', () => lib.timestampPlaceholderSection('الوقت')),
    sports: section('sports', () => lib.sportsSection({ gameId: 1, homeTeam: { name: 'الأهلي', abbreviation: 'AHL' }, awayTeam: { name: 'الزمالك', abbreviation: 'ZAM' }, homeScore: 2, awayScore: 1 })),
    videosection: section('videosection', () => lib.videoSection({ postId: 1, title: 'فيديو', url: VIDEO, thumbnailUrl: IMG, creator: 'test', progressiveUrls: [VIDEO] })),
    reminder: section('reminder', () => lib.reminderSection({ reminderId: 1, title: 'تذكير', triggerTime: Math.floor(Date.now() / 1000) + 3600 })),
    comment: section('comment', () => lib.commentSection({ text: 'تعليق', actorName: 'test', profileImage: IMG2, likes: 3 })),
    entity: section('entity', () => lib.compactEntitySection({ title: 'اسم', subtitle: 'وصف', entityId: 1, entityUrl: URL })),
    actionlist: section('actionlist', () => lib.actionListSection([lib.actionListRow({ title: 'صف', subtitle: 'وصف', url: URL })])),
    planner: section('planner', () => lib.searchPlannerSection({ steps: [lib.plannerStep({ title: 'خطوة', instruction: 'ابحث' })] })),
    searchv2: section('searchv2', () => lib.searchResultV2Section({ sources: [], steps: [lib.plannerStep({ title: 'خطوة' })] })),
    snippet: section('snippet', () => lib.plannerSnippetSection({ header: 'بحث', currentStep: 1, totalSteps: 3 })),
    thought: section('thought', () => lib.chainOfThoughtSection({ header: 'خطوة تفكير', text: 'شرح **markdown**' })),
    chaining: section('chaining', () => lib.chainingSuggestionSection({ title: 'اقتراح', promptText: '.menu' })),
    calendar: section('calendar', () => lib.calendarWidgetSection({ title: 'التقويم', sections: [{ date: '2026-12-08', events: [lib.calendarEvent({ title: 'ميعاد', startTime: '2026-12-08T10:00:00', endTime: '2026-12-08T11:00:00' })] }] })),
    mediagrid: section('mediagrid', () => lib.mediaGridSection([lib.mediaItem({ previewUrl: IMG, fullUrl: IMG }), lib.mediaItem({ previewUrl: IMG2, fullUrl: IMG2 })])),
    ctxsources: section('ctxsources', () => lib.contextualSourcesSection([{ url: URL, title: 'GitHub' }])),
    file: section('file', () => lib.fileSection(PDF, { title: 'ملف', fileExtension: 'pdf' })),
    filelink: section('filelink', () => lib.fileLinkSection(PDF, { title: 'رابط ملف', fileExtension: 'pdf' })),
    quiz: section('quiz', () => lib.quizSection({ title: 'اختبار', questions: [{ question: '2 + 2 ؟', options: ['3', '4'], correctIndices: [1], explanation: '4' }] })),
    actiongroup: section('actiongroup', () => lib.actionGroupSection({ groupId: 'g', buttons: [{ actionId: '1', label: 'افتح', deeplinkUrl: URL }] })),
    comparison: section('comparison', () => lib.fusedComparisonSection({ columns: [{ productId: 1, title: 'أ', price: '10' }, { productId: 2, title: 'ب', price: '20' }], rows: [{ label: 'الحجم', cells: ['صغير', 'كبير'] }] })),

    places: section('places', () => lib.AIRich.newLayout('HScroll', [lib.placeEntityItem({ placeId: 1, name: 'مكان', imageUrl: IMG })])),
    social: section('social', () => lib.AIRich.newLayout('HScroll', [lib.socialEntityItem({ entityId: 1, name: 'test', pictureUrl: IMG2, entityUrl: URL })])),
    products: section('products', () => lib.AIRich.newLayout('HScroll', [lib.productEntityItem({ productId: 1, title: 'منتج', imageUrl: IMG, price: '50', productUrl: URL })])),
    surfing: section('surfing', () => lib.AIRich.newLayout('VStack', [lib.threadSurfingItem({ entity: 'مصر', prompts: ['معلومات أكتر'] })])),
    multiple: section('multiple', () => lib.multipleResponseSection([])),
    bloom: section('bloom', () => lib.bloomCardSection([lib.mediaItem({ previewUrl: IMG, fullUrl: IMG })])),

    // ===== footer
    footer: rich('footer', r => r.addFooterSection(lib.footerActionSection(Object.values(lib.FooterActionType)[0], { buttonText: 'افتح', url: URL }))),
    screen: rich('screen', r => r.addEmbeddedScreen(lib.embeddedScreen({ title: 'شاشة', content: [lib.dividerSection()] }))),

    // ===== submessages
    subtext: sub('subtext', () => lib.aiRichText('نص submessage')),
    subinline: sub('subinline', () => lib.aiRichInlineImage({ previewUrl: IMG, text: 'صورة', tapLinkUrl: URL })),
    subtable: sub('subtable', () => lib.aiRichTable({ title: 'جدول', rows: [{ items: ['أ', 'ب'], isHeading: true }, { items: ['1', '2'] }] })),
    subgrid: sub('subgrid', () => lib.aiRichGridImage({ gridImageUrl: { imagePreviewUrl: IMG }, imageUrls: [{ imagePreviewUrl: IMG }, { imagePreviewUrl: IMG2 }] })),
    subcode: sub('subcode', () => lib.aiRichCode({ language: 'javascript', blocks: ['console.log(1)'] })),
    gif: sub('gif', () => lib.aiRichDynamic({ type: 2, version: 1, url: 'https://upload.wikimedia.org/wikipedia/commons/2/2c/Rotating_earth_%28large%29.gif', loopCount: 0 })),
    latex: sub('latex', () => lib.aiRichLatex({ text: 'E = mc^2', expressions: [{ latexExpression: 'E = mc^2' }] })),
    submap: sub('submap', () => lib.aiRichMap({ centerLatitude: 30.04, centerLongitude: 31.23, latitudeDelta: 0.1, longitudeDelta: 0.1, annotations: [{ annotationNumber: 1, latitude: 30.04, longitude: 31.23, title: 'القاهرة' }] })),

    buttons: (conn, m) => new lib.Button(conn)
        .setBody('🧪 buttons').setFooter('تجربة')
        .addReply('رد', '.menu')
        .addUrl('رابط', URL)
        .addCopy('نسخ', '12345')
        .send(m.chat, { quoted: m }),
    list: (conn, m) => new lib.Button(conn)
        .setBody('🧪 list')
        .addSelection('القائمة')
        .makeSection('قسم')
        .makeRow('', 'اختيار', 'وصف', '.menu')
        .send(m.chat, { quoted: m }),
    buttonsv2: (conn, m) => new lib.ButtonV2(conn)
        .setBody('🧪 buttonsv2')
        .addButton('زرار', '.menu')
        .send(m.chat, { quoted: m }),
    carousel: async (conn, m) => {
        const card = (img, title) => new lib.Button(conn)
            .setImage(img).setBody(title).addReply('اختار', '.menu').toCard()

        await new lib.Carousel(conn)
            .setBody('🧪 carousel')
            .addCard([await card(IMG, 'كارت 1'), await card(IMG2, 'كارت 2')])
            .send(m.chat, { quoted: m })
    },
    a2ui: (conn, m) => lib.sendA2UI(conn, m.chat, [lib.a2uiColumn('root', ['t']), lib.a2uiText('t', '🧪 a2ui')], { quoted: m }),
    a2uibloks: (conn, m) => lib.sendA2UIBloks(conn, m.chat, [lib.a2uiColumn('root', ['t']), lib.a2uiText('t', '🧪 a2uibloks')], { quoted: m })
}

const handler = async (m, { conn, text }) => {
    const args = text?.trim().toLowerCase().split(/\s+/).filter(Boolean) || []
    const names = args[0] === 'all' ? Object.keys(tests) : args

    if (!names.length || names.some(n => !Object.hasOwn(tests, n))) {
        return m.reply(`.richfull all\nأو اختار:\n${Object.keys(tests).join(', ')}`)
    }

    if (m.chat.endsWith('@g.us') && names.length > 3) {
        return m.reply('جرب الكل في الخاص مش في الجروب')
    }

    const report = []

    for (const name of names) {
        try {
            console.log('[RICHFULL]', name)
            await tests[name](conn, m)
            report.push(`✅ ${name}`)
        } catch (error) {
            console.error(`[RICHFULL ${name}]`, error)
            report.push(`❌ ${name}: ${error.message}`)
        }

        await new Promise(resolve => setTimeout(resolve, 3000))
    }

    await m.reply(report.join('\n'))
}

handler.help = ['richfull']
handler.tags = ['tools']
handler.command = ['richfull']

export default handler