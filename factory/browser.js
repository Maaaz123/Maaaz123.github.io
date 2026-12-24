/* يُستخدم فقط عند نشر النظام على موقع مستقل: الحفظ في متصفح الزائر، والتنزيل مباشر، وبدون ذكاء اصطناعي */
window.SITE = true;
window.claude = (() => {
  const KEY = 'factory-readiness';
  const load = () => JSON.parse(localStorage.getItem(KEY) || '{}');
  const store = all => localStorage.setItem(KEY, JSON.stringify(all));
  const db = { collection: () => ({
    get: async () => ({ docs: Object.values(load()).map(v => ({ data: () => v })) }),
    doc: id => ({
      set: async v => { const all = load(); all[id] = v; store(all); },
      delete: async () => { const all = load(); delete all[id]; store(all); }
    })
  }) };
  const downloads = { save: async ({ filename, data }) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'text/html;charset=utf-8' }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  } };
  const parts = { db, downloads, user: { id: async () => 'browser' } };
  return { use: async name => parts[name] || null };
})();
