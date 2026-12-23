import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

// خريطة المكتبات المعروفة: اسمها المختصر → { pkg, source }
// لو الاسم مش موجود هنا، هيتم اعتباره npm package عادي
const KNOWN_PACKAGES = {
    baileys: {
        pkg: "@rexxhayanasi/elaina-baileys",
        source: "git+https://github.com/rexxzyid/elaina-baileys.git"
    },
    elaina: {
        pkg: "@rexxhayanasi/elaina-baileys",
        source: "git+https://github.com/rexxzyid/elaina-baileys.git"
    }
};

// يبني هدف التثبيت النهائي
function resolveTarget(name) {
    const key = String(name || "").toLowerCase().replace(/^@?rexxhayanasi\//, "").replace(/@.*$/, "").trim();
    const known = KNOWN_PACKAGES[key];
    if (known) return `${known.pkg}@${known.source}`;
    return name; // npm عادي
}

// التحقق من صحة اسم الباكيج (يمنع shell injection)
function isValidPackage(pkg) {
    // يسمح بـ: @scope/name واسم عادي ونسخة @x.y.z و git+https://... و github:user/repo
    return /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*(@[a-z0-9._\-\/\+:]+)?$/i.test(pkg)
        || /^(git\+https?|https?|github):\/\/[^\s;&|`$()<>\\"']+$/i.test(pkg)
        || /^github:[^\s;&|`$()<>\\"']+$/i.test(pkg);
}

let handler = async (m, { conn, args, text } = {}) => {
    if (!text?.trim()) {
        return m.reply(
            `📦 *Package Manager*\n\n` +
            `*التثبيت العادي:*\n` +
            `• .cmd axios\n` +
            `• .cmd axios chalk\n\n` +
            `*تحديث مكتبة معروفة:*\n` +
            `• .cmd update baileys\n` +
            `• .cmd update elaina\n\n` +
            `*تحديث أي مكتبة من npm:*\n` +
            `• .cmd update axios\n` +
            `• .cmd update @rexxhayanasi/elaina-baileys\n\n` +
            `*تثبيت من git مباشرة:*\n` +
            `• .cmd git+https://github.com/user/repo.git\n\n` +
            `سيتم تنفيذ:\n` +
            `\`npm install <target>\``
        );
    }

    // فلترة الفلاجات (مش أسماء باكيجات)
    const rawArgs = args.filter(a => !a.startsWith('-'));
    const isUpdate = rawArgs[0]?.toLowerCase() === 'update';
    const names = isUpdate ? rawArgs.slice(1) : rawArgs;

    if (!names.length) {
        return m.reply(
            isUpdate
                ? "❌ اكتب اسم المكتبة بعد `update`.\nمثال: `.cmd update baileys`"
                : "❌ اكتب اسم مكتبة واحدة على الأقل."
        );
    }

    // منع shell injection
    const invalid = names.some(n => !isValidPackage(n));
    if (invalid) {
        return m.reply("❌ اسم الباكيج يحتوي على رموز غير مسموحة أو صيغة غير مدعومة.");
    }

    // لو update: نحدد المصدر (git repo للمعروف، npm لأي حاجة تانية)
    // لو install: نستخدم الاسم زي ما هو
    const targets = isUpdate ? names.map(resolveTarget) : names;

    // لو update لمكتبة معروفة، نضيف @latest عشان نجبر التحديث لو npm
    const finalTargets = targets.map((t, i) => {
        if (!isUpdate) return t;
        // لو الهدف git (فيه @git+) ما نضيفش @latest
        if (/@(git\+|https?:|github:)/i.test(t)) return t;
        return t.includes('@latest') ? t : `${t}@latest`;
    });

    // نضيف --save عشان يتحفظ في package.json
    const command = `npm install ${finalTargets.join(" ")} --save`;

    await m.reply(
        `📦 *${isUpdate ? 'Updating' : 'Installing'} Packages...*\n\n` +
        `\`\`\`${command}\`\`\`\n\n` +
        `⏳ جاري التنفيذ... (قد يستغرق دقيقة أو أكثر)`
    );

    try {
        const { stdout, stderr } = await execAsync(command, {
            cwd: process.cwd(),
            timeout: 300000, // 5 دقائق للمكتبات الكبيرة من git
            maxBuffer: 1024 * 1024 * 5
        });

        let output = stdout || stderr || "تم التثبيت بنجاح.";
        if (output.length > 3500) output = output.slice(-3500);

        const summary = finalTargets.map((t, i) => `• ${names[i]} → ${t}`).join("\n");

        await m.reply(
            `✅ *${isUpdate ? 'Update' : 'Installation'} Finished*\n\n` +
            `📦 Packages:\n${summary}\n\n` +
            `\`\`\`\n${output}\n\`\`\``
        );

        // لو المكتبة core (baileys)، ننصح بإعادة التشغيل
        if (isUpdate && names.some(n => KNOWN_PACKAGES[n.toLowerCase()])) {
            await m.reply("⚠️ *مهم:* لتطبيق التحديث على المكتبة الأساسية، لازم تعيد تشغيل البوت (restart).");
        }
    } catch (error) {
        let output =
            error?.stdout ||
            error?.stderr ||
            error?.message ||
            "Unknown error";
        if (output.length > 3500) output = output.slice(-3500);

        const summary = finalTargets.map((t, i) => `• ${names[i]} → ${t}`).join("\n");

        await m.reply(
            `❌ *${isUpdate ? 'Update' : 'Installation'} Failed*\n\n` +
            `📦 Packages:\n${summary}\n\n` +
            `\`\`\`\n${output}\n\`\`\``
        );
    }
};

handler.help = ['cmd', 'cmd update <pkg>'];
handler.tags = ['owner'];
handler.command = /^(cmd)$/i;

export default handler;