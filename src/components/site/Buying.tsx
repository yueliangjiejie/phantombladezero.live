'use client';

import { useState } from 'react';

import { track } from './PlayerTools';

const panel =
  'not-prose my-6 border border-site-outline-variant bg-site-surface-container p-4 sm:p-6';
const field =
  'block w-full min-w-0 mt-2 min-h-12 border border-site-outline-strong bg-site-surface px-2 text-site-on-surface';
const link =
  'inline-flex min-h-11 items-center border border-site-outline-strong px-3 text-site-primary hover:border-site-primary';
const stores = [
  ['Steam', 'https://store.steampowered.com/app/4115450/Phantom_Blade_Zero/'],
  ['Fanatical · Steam', 'https://www.fanatical.com/en/game/phantom-blade-zero'],
  ['Epic Games', 'https://store.epicgames.com/p/phantom-blade-zero-e78a35'],
  ['PS5', 'https://store.playstation.com/concept/10017620'],
  [
    'Steam · Deluxe Upgrade',
    'https://store.steampowered.com/app/5041150/Phantom_Blade_Zero_Deluxe_Edition_Upgrade/',
  ],
];

export function Buying({ locale }: { locale: string }) {
  const zh = locale === 'zh';
  const [owned, setOwned] = useState(0);
  const choices = zh
    ? ['还没买', '已有 Steam 标准版', '已有数字豪华版']
    : ['New player', 'Own Steam Standard', 'Own Digital Deluxe'];
  const tips = zh
    ? [
        '只想玩主线，选标准版。想要游戏内画册、原声和两套额外服装，再比较豪华版差价。购买激活码前核对地区、平台和结算币种。',
        '先查 Steam 库里的 DLC。只缺豪华奖励时，比较升级包价格，无需再买本体。升级包不能单独启动。',
        '这四项奖励已经包含在内，无需再购买升级包。找不到画册时先检查附加内容安装状态。',
      ]
    : [
        'Standard includes the game. Compare Deluxe if you want the in-game artbook, soundtrack and two outfits. Check key activation region, platform and checkout currency.',
        'Check your Steam library for DLC first. The upgrade adds the extras and requires the base game. Avoid buying the full game twice.',
        'You already own the extras. Skip the upgrade. Check installed add-ons if the artbook is missing.',
      ];
  return (
    <section id="buy" className={panel}>
      <h2 className="text-xl font-semibold">
        {zh ? '买哪个版本？' : 'Which edition should I buy?'}
      </h2>
      <div className="my-4 flex flex-wrap gap-2">
        {choices.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={owned === i}
            className={
              link +
              ' aria-pressed:border-site-primary aria-pressed:bg-site-primary aria-pressed:text-site-on-primary'
            }
            onClick={() => {
              setOwned(i);
              track('edition_' + i);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mb-4 leading-relaxed">
        {tips[owned]}
      </p>
      <div className="flex flex-wrap gap-2">
        {(owned === 0
          ? stores.slice(0, 4)
          : owned === 1
            ? stores.slice(4)
            : []
        ).map(([name, url]) => (
          <a
            key={name}
            href={url}
            className={link}
            onClick={() => track('store_' + name.split(' ')[0] + ('_' + owned))}
          >
            {name} ↗
          </a>
        ))}
      </div>
      {owned === 0 && <PriceCompare zh={zh} />}
      {owned !== 2 && (
        <p className="my-3 text-sm">
          {zh
            ? '普通商店链接，本站目前不收佣金。价格以结算页为准。'
            : 'Direct store links. We currently earn no commission. Check final prices at checkout.'}
        </p>
      )}
      <a
        className="text-site-primary underline"
        href={
          (zh ? '/zh' : '') +
          (owned === 2
            ? '/guides/guide/artbook'
            : '/system-requirements#pc-check')
        }
      >
        {owned === 2
          ? zh
            ? '查看画册说明'
            : 'Find your artbook'
          : zh
            ? '购买前测一下电脑配置'
            : 'Check your PC before buying'}{' '}
        →
      </a>
    </section>
  );
}

function PriceCompare({ zh }: { zh: boolean }) {
  const [result, setResult] = useState('');
  return (
    <details className="border-site-outline-variant my-4 border-y py-3">
      <summary className="text-site-primary cursor-pointer">
        {zh
          ? 'Steam 和 Fanatical 哪家更便宜？'
          : 'Compare Steam and Fanatical prices'}
      </summary>
      <p className="my-3 text-sm">
        {zh
          ? '确认激活地区和版本一致。输入同一币种的含税、含手续费结算价。'
          : 'Check the activation region and match editions. Use the same currency and include taxes and fees.'}
      </p>
      <form
        onChange={() => setResult('')}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const cents = (k: string) => Math.round(Number(data.get(k)) * 100);
          const diff = cents('Steam') - cents('Fanatical');
          const store = diff > 0 ? 'Fanatical' : 'Steam';
          const saving = (Math.abs(diff) / 100).toFixed(2);
          setResult(
            diff === 0
              ? zh
                ? '两家同价，优先比较退款条件。'
                : 'Same total. Compare refund terms.'
              : store + (zh ? ' 便宜 ' : ' costs less by ') + saving
          );
          track('price_compare');
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {['Steam', 'Fanatical'].map((name) => (
            <label key={name} className="min-w-0">
              {name}
              <input
                className={field}
                type="number"
                inputMode="decimal"
                min="0"
                max="999999999"
                step="0.01"
                name={name}
                required
              />
            </label>
          ))}
        </div>
        <button type="submit" className={link + ' mt-3'}>
          {zh ? '计算差价' : 'Compare totals'}
        </button>
        <output className="mt-2 block" aria-live="polite">
          {result}
        </output>
      </form>
    </details>
  );
}

export function PCCheck({
  zh,
  rows,
}: {
  zh: boolean;
  rows: { min: string; rec: string; spec: string }[];
}) {
  const [values, setValues] = useState<string[]>([]);
  const [result, show] = useState(false);
  const yes = zh ? '符合' : 'Yes',
    no = zh ? '不符合' : 'No',
    other = zh ? '其他型号或不确定' : 'Other or unsure';
  const options = rows
    .slice(0, 6)
    .map((r, i) =>
      i === 1 || i === 2
        ? [...r.min.split(' / '), ...r.rec.split(' / '), other]
        : [yes, no, other]
    );
  const missing = rows.slice(0, 6).filter((_, i) => values[i] === no);
  const unknown = rows.slice(0, 6).filter((_, i) => values[i] === other);
  const recommended = [1, 2].every((i) =>
    rows[i].rec.split(' / ').includes(values[i])
  );
  const outcome = missing.length
    ? 'below'
    : unknown.length
      ? 'unknown'
      : recommended
        ? 'recommended'
        : 'minimum';
  const names = (items: typeof rows) => items.map((r) => r.spec).join(' / ');
  return (
    <form
      id="pc-check"
      className={panel}
      onSubmit={(e) => {
        e.preventDefault();
        show(true);
        track('pc_' + outcome);
      }}
    >
      <h2 className="text-xl font-semibold">
        {zh ? '我的电脑能玩吗？' : 'Can my PC run it?'}
      </h2>
      <p className="my-3 text-sm">
        {zh
          ? 'Windows 按 Win + R，输入 dxdiag 查看处理器、显卡与 DirectX。仅匹配官方列出的桌面型号，未知或笔记本型号请选其他。配置留在本页。'
          : 'On Windows press Win + R and enter dxdiag. Match exact desktop models only. Choose Other for laptops or unlisted parts. Your selections stay on this page.'}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {options.map((list, i) => (
          <label className="min-w-0 text-sm" key={i}>
            {rows[i].spec}
            {i !== 1 && i !== 2
              ? ' · ' + (i === 4 ? '≥ ' : '') + rows[i].min
              : ''}
            <select
              className={field}
              required
              value={values[i] || ''}
              onChange={(e) => {
                const next = values.slice();
                next[i] = e.target.value;
                setValues(next);
                show(false);
              }}
            >
              <option value="">{zh ? '请选择' : 'Choose'}</option>
              {list.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button
        type="submit"
        className="bg-site-primary text-site-on-primary mt-5 min-h-12 px-5 font-semibold"
      >
        {zh ? '测算配置' : 'Check my PC'}
      </button>
      <div role="status" className="mt-4 leading-relaxed">
        {result && (
          <>
            {missing.length > 0 && (
              <p>
                {zh ? '未满足最低要求，请先核对 ' : 'Below minimum. Check '}
                {names(missing)}
              </p>
            )}
            {unknown.length > 0 && (
              <p>
                {zh
                  ? '无法判定，请对照下表核实 '
                  : 'Unverified. Compare with the table below for '}
                {names(unknown)}
              </p>
            )}
            {!unknown.length && !missing.length && (
              <p>
                {recommended
                  ? zh
                    ? '符合推荐档'
                    : 'Recommended match'
                  : zh
                    ? '符合最低档'
                    : 'Minimum match'}{' '}
                · {recommended ? rows[6].rec : rows[6].min}
              </p>
            )}
            <p className="text-sm">
              {zh
                ? '官方目标基于超分辨率，实际帧率因环境而异。'
                : 'Targets use upscaling. Actual performance varies.'}
            </p>
            {outcome !== 'below' && outcome !== 'unknown' && (
              <a
                className="text-site-primary underline"
                onClick={() => track('pc_to_buy')}
                href={(zh ? '/zh' : '') + '/guides/guide/game-overview#buy'}
              >
                {zh ? '比较版本与商店' : 'Compare editions and stores'} →
              </a>
            )}
          </>
        )}
      </div>
    </form>
  );
}
