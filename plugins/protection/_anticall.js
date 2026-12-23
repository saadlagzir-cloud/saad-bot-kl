let callListenerRegistered = false;

const handler = () => {};

handler.before = async function () {
  if (callListenerRegistered) return;
  callListenerRegistered = true;

  this.ev.on('call', async (calls) => {
    try {
      for (const call of calls || []) {
        if (call.status !== 'offer') continue;

        const caller = call.from;
        if (!caller) continue;

        await this.rejectCall(call.id, caller);
        await this.updateBlockStatus(caller, 'block');

        console.log(`تم رفض وحظر المكالمة من: ${caller}`);
      }
    } catch (error) {
      console.error('خطأ في نظام حظر المكالمات:', error);
    }
  });
};

export default handler;
