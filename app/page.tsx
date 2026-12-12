'use client';

import { useEffect, useMemo, useState } from 'react';

type Status = 'needs_check' | 'normal' | 'offline';
type Account = { id: string; name: string; phone: string; status: Status; checkedAt: string; notes: string };
type Log = { id: string; accountName: string; message: string; createdAt: string };

const STORE = 'care-wa-manager-account-care-v1';
const checklist = [
  '检查手机及网络连接',
  '确认 WhatsApp 应用可正常打开',
  '查看应用内是否有安全提醒',
  '确认手机日期与时间正确',
  '检查设备储存空间及备份状态',
];
const dateKey = () => new Date().toLocaleDateString('en-CA');

export default function Home() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [ready, setReady] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | Status>('all');
  const [tab, setTab] = useState<'accounts' | 'routine' | 'history'>('accounts');
  const [reminderTime, setReminderTime] = useState('09:00');
  const [reminderOn, setReminderOn] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const data = JSON.parse(raw);
        setAccounts(Array.isArray(data.accounts) ? data.accounts : []);
        setLogs(Array.isArray(data.logs) ? data.logs : []);
        setDone(data.done || {});
        setReminderTime(data.reminderTime || '09:00');
        setReminderOn(Boolean(data.reminderOn));
      }
    } catch { /* Ignore invalid local data; the user can restore a backup. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORE, JSON.stringify({ accounts, logs, done, reminderTime, reminderOn }));
  }, [accounts, logs, done, reminderTime, reminderOn, ready]);

  useEffect(() => {
    if (!ready || !reminderOn) return;
    const timer = window.setInterval(() => {
      const now = new Date();
      const hhmm = now.toTimeString().slice(0, 5);
      const key = 'care-wa-reminder-' + dateKey() + '-' + reminderTime;
      if (hhmm === reminderTime && localStorage.getItem(key) !== 'sent' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('CARE WA 每日养护提醒', { body: '请打开账号面板，完成今天的账号及设备检查。' });
        localStorage.setItem(key, 'sent');
      }
    }, 20000);
    return () => window.clearInterval(timer);
  }, [ready, reminderOn, reminderTime]);

  const visible = useMemo(() => accounts.filter((a) =>
    (filter === 'all' || a.status === filter) &&
    (a.name + ' ' + a.phone + ' ' + a.notes).toLowerCase().includes(search.toLowerCase())
  ), [accounts, filter, search]);

  const counts = {
    all: accounts.length,
    normal: accounts.filter((a) => a.status === 'normal').length,
    needs: accounts.filter((a) => a.status === 'needs_check').length,
    offline: accounts.filter((a) => a.status === 'offline').length,
  };

  function addLog(accountName: string, message: string) {
    setLogs((old) => [{ id: crypto.randomUUID(), accountName, message, createdAt: new Date().toISOString() }, ...old].slice(0, 500));
  }

  function addAccount() {
    if (!name.trim()) return;
    const account: Account = { id: crypto.randomUUID(), name: name.trim(), phone: phone.trim(), status: 'needs_check', checkedAt: '', notes: notes.trim() };
    setAccounts((old) => [account, ...old]);
    addLog(account.name, '新增账号登记');
    setName(''); setPhone(''); setNotes('');
  }

  function setStatus(account: Account, status: Status) {
    const label = status === 'normal' ? '已人工检查 / 正常' : status === 'offline' ? '未连接' : '待检查';
    setAccounts((old) => old.map((a) => a.id === account.id ? { ...a, status, checkedAt: new Date().toISOString() } : a));
    addLog(account.name, '状态更新：' + label);
  }

  function removeAccount(account: Account) {
    if (!window.confirm('确定删除「' + account.name + '」的登记资料吗？')) return;
    setAccounts((old) => old.filter((a) => a.id !== account.id));
    addLog(account.name, '删除账号登记资料');
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify({ accounts, logs, done, exportedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'care-wa-backup-' + dateKey() + '.json'; link.click();
    URL.revokeObjectURL(url);
  }

  async function enableReminder() {
    if (!('Notification' in window)) { alert('此浏览器不支持通知。'); return; }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setReminderOn(true);
      new Notification('CARE WA 提醒已开启', { body: '每天 ' + reminderTime + ' 提醒你检查账号。' });
    } else alert('请在浏览器设置中允许通知。');
  }

  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brandMark">C</span><span><b>CARE WA</b><small>ACCOUNT CARE</small></span></div>
      <p className="sideCaption">个人工作空间</p><div className="profile">●　管理员 · 私人使用</div>
      <p className="sideCaption">管理菜单</p>
      <button className={tab === 'accounts' ? 'nav active' : 'nav'} onClick={() => setTab('accounts')}>▦　账号总览</button>
      <button className={tab === 'routine' ? 'nav active' : 'nav'} onClick={() => setTab('routine')}>☑　每日养护清单</button>
      <button className={tab === 'history' ? 'nav active' : 'nav'} onClick={() => setTab('history')}>◷　维护历史</button>
      <div className="sideFoot">仅用于账号登记与人工检查</div>
    </aside>

    <section className="main">
      <header className="topbar"><div><span>CARE WA MANAGER</span><b> / {tab === 'accounts' ? '账号总览' : tab === 'routine' ? '每日养护清单' : '维护历史'}</b></div><button className="secondary" onClick={exportBackup}>↓　备份资料</button></header>
      <div className="content">
        {tab === 'accounts' && <>
          <div className="pageHead"><div><p className="eyebrow">ACCOUNT HEALTH</p><h1>账号健康总览</h1><p>集中登记 50+ 账号，并记录人工检查状态。</p></div><button className="primary" onClick={() => document.getElementById('account-name')?.focus()}>＋ 添加账号</button></div>
          <div className="notice"><b>使用说明</b><p>本面板不会连接或读取 WhatsApp 内部状态。请人工检查后更新状态；不会自动发送消息、模拟聊天或绕过平台限制。</p></div>
          <div className="stats">
            <button className={filter === 'all' ? 'stat selected' : 'stat'} onClick={() => setFilter('all')}><span>全部账号</span><strong>{counts.all}</strong></button>
            <button className={filter === 'normal' ? 'stat selected' : 'stat'} onClick={() => setFilter('normal')}><span>已检查 / 正常</span><strong>{counts.normal}</strong></button>
            <button className={filter === 'needs_check' ? 'stat selected' : 'stat'} onClick={() => setFilter('needs_check')}><span>待检查</span><strong>{counts.needs}</strong></button>
            <button className={filter === 'offline' ? 'stat selected' : 'stat'} onClick={() => setFilter('offline')}><span>未连接</span><strong>{counts.offline}</strong></button>
          </div>
          <section className="panel">
            <div className="panelHead"><div><h2>我的 WhatsApp 账号</h2><p>可持续新增账号，没有固定数量上限。</p></div><span>{visible.length} 个账号</span></div>
            <div className="formGrid">
              <input id="account-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="账号名称，例如：手机账号 01" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="电话号码（可选）" />
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="设备或备注（可选）" />
              <button className="primary" onClick={addAccount}>保存账号</button>
            </div>
            <div className="tools"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索账号名称、号码或备注" /><select value={filter} onChange={(e) => setFilter(e.target.value as 'all' | Status)}><option value="all">全部状态</option><option value="normal">已检查 / 正常</option><option value="needs_check">待检查</option><option value="offline">未连接</option></select></div>
            <div className="accountList">{visible.map((a) => <article className="account" key={a.id}>
              <div className="accountBadge">WA</div><div className="accountInfo"><b>{a.name}</b><span>{a.phone || '未填写号码'}　·　最近检查：{a.checkedAt ? new Date(a.checkedAt).toLocaleString('zh-CN') : '尚未检查'}</span>{a.notes && <small>{a.notes}</small>}</div>
              <span className={'status ' + a.status}>{a.status === 'normal' ? '已检查 / 正常' : a.status === 'offline' ? '未连接' : '待检查'}</span>
              <div className="actions"><button title="标记正常" onClick={() => setStatus(a, 'normal')}>✓</button><button title="待检查" onClick={() => setStatus(a, 'needs_check')}>◷</button><button title="标记未连接" onClick={() => setStatus(a, 'offline')}>⊘</button><button title="删除" onClick={() => removeAccount(a)}>×</button></div>
            </article>)}{visible.length === 0 && <div className="empty">还没有账号记录。使用上方表格添加第一个账号。</div>}</div>
          </section>
        </>}

        {tab === 'routine' && <>
          <div className="pageHead"><div><p className="eyebrow">DAILY CARE</p><h1>每日养护清单</h1><p>完成检查后勾选，进度会保存在当前浏览器。</p></div><span className="datePill">{dateKey()}</span></div>
          <section className="panel narrow"><div className="panelHead"><div><h2>每日设备检查</h2><p>只做日常设备与应用检查，不需要发送消息。</p></div><span>{checklist.filter((_, i) => done[dateKey() + '-' + i]).length}/{checklist.length} 已完成</span></div>
            <div className="reminder"><div><b>每日浏览器提醒</b><small>需要网站保持打开，并允许浏览器通知。</small></div><input aria-label="提醒时间" type="time" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} /><button className="secondary" onClick={enableReminder}>{reminderOn ? '提醒已开启' : '开启提醒'}</button><button className="textButton" onClick={() => setReminderOn(false)}>关闭</button></div>
            {checklist.map((item, i) => <label className="checkItem" key={item}><input type="checkbox" checked={!!done[dateKey() + '-' + i]} onChange={(e) => { const key = dateKey() + '-' + i; setDone((old) => ({ ...old, [key]: e.target.checked })); addLog('每日清单', (e.target.checked ? '完成：' : '取消：') + item); }} /><span>{item}</span></label>)}
          </section>
        </>}

        {tab === 'history' && <>
          <div className="pageHead"><div><p className="eyebrow">MAINTENANCE LOG</p><h1>维护历史</h1><p>查看账号状态更新及每日检查记录。</p></div><button className="secondary" onClick={exportBackup}>↓　导出备份</button></div>
          <section className="panel">{logs.length ? logs.map((log) => <div className="history" key={log.id}><b>{log.accountName}</b><span>{log.message}</span><small>{new Date(log.createdAt).toLocaleString('zh-CN')}</small></div>) : <div className="empty">暂时没有维护记录。新增账号或更新状态后，记录会显示在这里。</div>}</section>
        </>}
        <footer>CARE WA MANAGER · 账号登记、人工检查与维护提醒</footer>
      </div>
    </section>
  </main>;
}
