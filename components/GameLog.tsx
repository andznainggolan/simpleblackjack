'use client';

import { useEffect, useRef } from 'react';
import { GameLog } from '@/lib/types';

interface Props {
  logs: GameLog[];
}

const logStyles: Record<GameLog['type'], string> = {
  info:   'text-gray-300',
  win:    'text-green-400 font-semibold',
  lose:   'text-red-400 font-semibold',
  action: 'text-yellow-300',
  system: 'text-purple-300 font-semibold',
};

export default function GameLogPanel({ logs }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 h-64 overflow-y-auto font-mono text-xs">
      <div className="text-gray-500 text-xs mb-2 uppercase tracking-wider">Game Log</div>
      {logs.map(log => (
        <div key={log.id} className={`py-0.5 ${logStyles[log.type]}`}>
          {log.message}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
