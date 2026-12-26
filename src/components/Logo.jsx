import { config } from '../data/config'

export default function Logo({ className = '' }) {
  const [primera, ...resto] = config.storeName.split(' ')

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="relative block size-11 shrink-0 overflow-hidden" aria-hidden="true">
        <img src="/logooo.png" alt="" width="64" height="64"
          className="absolute left-1/2 top-1/2 size-16 max-w-none -translate-x-1/2 -translate-y-[44%] object-contain" />
      </span>
      <span className="font-logo text-xl font-bold uppercase tracking-widest">
        {primera} <span className="text-pop">{resto.join(' ')}</span>
      </span>
    </span>
  )
}