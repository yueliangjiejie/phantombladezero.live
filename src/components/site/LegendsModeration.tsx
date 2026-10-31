'use client';

import { useState } from 'react';

type PendingEntry = {
  id: string;
  name: string;
  message: string;
  score: number | null;
  proof_mime: string | null;
  created_at: number;
  status: 'pending' | 'approved';
};

export function LegendsModeration({ locale }: { locale: string }) {
  const zh = locale === 'zh';
  const [token, setToken] = useState('');
  const [entries, setEntries] = useState<PendingEntry[]>([]);
  const [notice, setNotice] = useState('');
  const [proofs, setProofs] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<'pending' | 'approved'>('pending');

  async function load(status: 'pending' | 'approved' = filter) {
    const response = await fetch(`/api/legends/moderate?status=${status}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!response.ok)
      throw new Error(
        zh ? '密钥无效或服务不可用。' : 'Invalid token or service unavailable.'
      );
    const data = await response.json();
    setFilter(status);
    setEntries(data.entries ?? []);
    setNotice('');
  }

  async function showProof(id: string) {
    try {
      const response = await fetch(`/api/legends/moderate/proof/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('Screenshot unavailable');
      const url = URL.createObjectURL(await response.blob());
      setProofs((current) => ({ ...current, [id]: url }));
    } catch (error) {
      setNotice(String(error));
    }
  }

  async function moderate(
    id: string,
    action: 'approve' | 'reject' | 'hide' | 'ban-ip' | 'ban-name'
  ) {
    try {
      const response = await fetch('/api/legends/moderate', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, action }),
      });
      if (!response.ok) throw new Error('Moderation failed');
      setEntries((current) => current.filter((entry) => entry.id !== id));
      if (proofs[id]) URL.revokeObjectURL(proofs[id]);
      setNotice(zh ? '已处理。' : 'Done.');
    } catch (error) {
      setNotice(String(error));
    }
  }

  const button =
    'border-site-outline-strong hover:border-site-primary min-h-11 border px-3 text-sm';
  return (
    <div className="mx-auto max-w-[900px] space-y-6 px-4 py-8 sm:px-6">
      <h1 className="text-site-on-surface text-3xl">
        {zh ? '传奇审核' : 'Legends moderation'}
      </h1>
      <p className="text-site-on-surface-variant">
        {zh
          ? '输入管理员密钥读取待审核投稿。密钥只保存在当前页面内存中。'
          : 'Enter the admin token to review pending posts. It stays in this page memory only.'}
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          load().catch((error) => setNotice(String(error)));
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          type="password"
          style={{
            background: 'var(--site-surface-container)',
            color: 'var(--site-on-surface)',
          }}
          value={token}
          onChange={(event) => setToken(event.target.value)}
          autoComplete="off"
          aria-label={zh ? '管理员密钥' : 'Admin token'}
          className="border-site-outline-strong bg-site-surface-container text-site-on-surface min-h-11 min-w-0 flex-1 border px-3"
        />
        <button className={button}>{zh ? '读取队列' : 'Load queue'}</button>
      </form>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() =>
            load('pending').catch((error) => setNotice(String(error)))
          }
          className={button}
        >
          {zh ? '待审核' : 'Pending'}
        </button>
        <button
          onClick={() =>
            load('approved').catch((error) => setNotice(String(error)))
          }
          className={button}
        >
          {zh ? '已公开' : 'Approved'}
        </button>
      </div>
      {notice && (
        <p role="status" className="text-site-primary break-words">
          {notice}
        </p>
      )}
      <div className="grid gap-4">
        {entries.map((entry) => (
          <article
            key={entry.id}
            className="border-site-outline-variant bg-site-surface-container min-w-0 space-y-3 border p-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <strong className="break-all">{entry.name}</strong>
              <span className="text-site-on-surface-variant text-sm">
                {entry.score === null
                  ? zh
                    ? '普通留言'
                    : 'Message'
                  : `${zh ? '自报成绩' : 'Self-reported'}: ${entry.score.toLocaleString()}`}
              </span>
            </div>
            <p className="break-words whitespace-pre-wrap">{entry.message}</p>
            {entry.proof_mime && (
              <>
                <button onClick={() => showProof(entry.id)} className={button}>
                  {zh ? '查看截图' : 'View screenshot'}
                </button>
                {proofs[entry.id] && (
                  // The preview is a short-lived authenticated blob URL, not a remote image.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={proofs[entry.id]}
                    alt={zh ? '投稿截图' : 'Submitted screenshot'}
                    className="max-h-80 max-w-full object-contain"
                  />
                )}
              </>
            )}
            <div className="flex flex-wrap gap-2">
              {(entry.status === 'pending'
                ? (['approve', 'reject', 'ban-ip', 'ban-name'] as const)
                : (['hide', 'ban-ip', 'ban-name'] as const)
              ).map((action) => (
                <button
                  key={action}
                  onClick={() => moderate(entry.id, action)}
                  className={button}
                >
                  {
                    {
                      approve: zh ? '通过' : 'Approve',
                      reject: zh ? '拒绝' : 'Reject',
                      hide: zh ? '隐藏' : 'Hide',
                      'ban-ip': zh ? '封禁 IP' : 'Ban IP',
                      'ban-name': zh ? '封禁昵称' : 'Ban name',
                    }[action]
                  }
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
