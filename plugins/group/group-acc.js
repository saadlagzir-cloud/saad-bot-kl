const handler = async (m, { conn, args }) => {
  const groupId = m.chat;
  const subCommand = (args[0] || '').toLowerCase();
  const option = args[1] || '';

  const formatDate = (timestamp) => {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date(Number(timestamp) * 1000));
  };

  const reply = (text) => conn.reply(m.chat, text, m);

  let requestList;

  try {
    requestList =
      await conn.groupRequestParticipantsList(groupId);
  } catch (error) {
    console.error('خطأ في جلب طلبات الانضمام:', error);
    return reply('تعذر جلب طلبات الانضمام. تأكد أن البوت مشرف.');
  }

  if (subCommand === 'list') {
    const formattedList = requestList.length
      ? requestList
          .map((request, index) => {
            const number = request.jid.split('@')[0];

            return (
              `*${index + 1}.*\n` +
              `• الرقم: ${number}\n` +
              `• طريقة الطلب: ${request.request_method || 'غير معروف'}\n` +
              `• وقت الطلب: ${formatDate(request.request_time)}\n`
            );
          })
          .join('\n')
      : 'لا توجد طلبات انضمام معلقة.';

    return reply(
      `*قائمة طلبات الانضمام:*\n\n${formattedList}`
    );
  }

  if (!['approve', 'reject'].includes(subCommand)) {
    return reply(
      `الأوامر المتاحة:\n\n` +
      `• acc list\n` +
      `• acc approve 1\n` +
      `• acc reject 1|2\n` +
      `• acc approve all\n` +
      `• acc reject all`
    );
  }

  if (!requestList.length) {
    return reply('لا توجد طلبات انضمام معلقة.');
  }

  if (option.toLowerCase() === 'all') {
    let success = 0;
    let failed = 0;

    for (const request of requestList) {
      try {
        const response =
          await conn.groupRequestParticipantsUpdate(
            groupId,
            [request.jid],
            subCommand
          );

        if (response?.[0]?.status === 'success') {
          success++;
        } else {
          failed++;
        }
      } catch (error) {
        failed++;
        console.error(
          `فشل تنفيذ العملية على ${request.jid}:`,
          error
        );
      }
    }

    const action =
      subCommand === 'approve' ? 'الموافقة' : 'الرفض';

    return reply(
      `تمت ${action} على جميع الطلبات.\n\n` +
      `• نجح: ${success}\n` +
      `• فشل: ${failed}`
    );
  }

  const indexes = option
    .split('|')
    .map(value => Number.parseInt(value.trim(), 10) - 1)
    .filter(index => Number.isInteger(index));

  const selectedRequests = indexes
    .map(index => requestList[index])
    .filter(Boolean);

  if (!selectedRequests.length) {
    return reply(
      'لم يتم العثور على طلبات مطابقة. استخدم أرقامًا مثل: 1 أو 1|3'
    );
  }

  let resultText = '';

  for (let i = 0; i < selectedRequests.length; i++) {
    const request = selectedRequests[i];

    try {
      const response =
        await conn.groupRequestParticipantsUpdate(
          groupId,
          [request.jid],
          subCommand
        );

      const status =
        response?.[0]?.status === 'success'
          ? 'نجحت'
          : 'فشلت';

      resultText +=
        `*${i + 1}.*\n` +
        `• الحالة: ${status}\n` +
        `• الرقم: ${request.jid.split('@')[0]}\n\n`;
    } catch (error) {
      resultText +=
        `*${i + 1}.*\n` +
        `• الحالة: فشلت\n` +
        `• الرقم: ${request.jid.split('@')[0]}\n\n`;

      console.error(
        `خطأ في معالجة ${request.jid}:`,
        error
      );
    }
  }

  const action =
    subCommand === 'approve'
      ? 'نتيجة الموافقة على الطلبات'
      : 'نتيجة رفض الطلبات';

  return reply(`*${action}:*\n\n${resultText}`);
};

handler.help = ['acc <option>'];
handler.tags = ['group'];
handler.command = /^acc$/i;
handler.group = true;
handler.botAdmin = true;
handler.fail = null;

export default handler;
