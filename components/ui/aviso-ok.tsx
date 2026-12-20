'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Toast } from '@/components/ui/estados';

export function AvisoOk({ mensagem }: { mensagem: string }) {
  const router = useRouter();
  const fechar = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('ok');
    router.replace(url.pathname + url.search, { scroll: false });
  }, [router]);
  return <Toast message={mensagem} onClose={fechar} />;
}
