"use client";

import { useEffect, useState } from "react";
import { Toast as ToastErro } from "@/design/components/fase3/feedback";
import { Icon } from "@/design/components/fase2/Icon";

type Props = { message: string; error?: boolean; duration?: number; onClose?: () => void };
const SAIDA_MS = 320;

function ToastSucesso({ message, duration = 3000, onClose }: Props) {
  const [anuncio, setAnuncio] = useState("");
  const [aSair, setASair] = useState(false);

  useEffect(() => {
    setAnuncio("");
    setASair(false);
    if (!message) return;
    let segundo = 0;
    const primeiro = window.requestAnimationFrame(() => {
      segundo = window.requestAnimationFrame(() => setAnuncio(message));
    });
    return () => {
      window.cancelAnimationFrame(primeiro);
      window.cancelAnimationFrame(segundo);
    };
  }, [message]);

  useEffect(() => {
    if (!anuncio || !onClose) return;
    const sair = window.setTimeout(() => setASair(true), Math.max(0, duration - SAIDA_MS));
    const fechar = window.setTimeout(onClose, duration);
    return () => {
      window.clearTimeout(sair);
      window.clearTimeout(fechar);
    };
  }, [anuncio, duration, onClose]);

  return (
    <>
      <span className="gia-sr-only" role="status" aria-atomic="true">{anuncio}</span>
      {message && (
        <div className={aSair ? "gia-toast is-leaving" : "gia-toast"} aria-hidden="true">
          <Icon name="sucesso" />
          <span>{message}</span>
        </div>
      )}
    </>
  );
}

export function Toast(props: Props) {
  return props.error ? <ToastErro {...props} /> : <ToastSucesso {...props} />;
}
