// Datos institucionales del club (fuente: club-info.md).

export const CLUB = {
  nombre: "Club Atlético Compañía General",
  sigla: "CACG",
  ciudad: "Salto, Buenos Aires",
  fundacion: "2 de agosto de 1922",
  whatsappTienda: "5492474471689",
  tienda: {
    direccion: "Alvear y Bernardino Esperanza — 1° piso",
    horario: "Lunes a viernes · 10 a 12 hs y 18 a 20 hs",
  },
  links: {
    instagram: "https://www.instagram.com/cacgsalto/",
    instagramTienda: "https://www.instagram.com/cacgstore/",
    linktree: "https://linktr.ee/cacgsalto",
    asociarse: "https://forms.gle/dbKnvLpCMdqSaUvy9",
    debitoAutomatico:
      "https://www.mercadopago.com.ar/subscriptions/checkout?preapproval_plan_id=2c93808481a321bd0181a6856a8a0148",
    appSocios: "https://play.google.com/store/apps/details?id=com.accessin.app",
    historiaLagarta:
      "https://docs.google.com/document/d/1uQwYCd2gk0LFWb3aGp7TIyhseewNdm5jNVISKJhCHuU/edit",
    fotosCentenario:
      "https://drive.google.com/drive/folders/1fVXgtnkOOiPU0nL-_j2zLHGk4U3JWHAu",
    subirFotos:
      "https://drive.google.com/drive/folders/1rXVhzmcjk5uflgooJrWlN5t16y1W7XVf",
    juveniles: "https://www.instagram.com/juveniles_cacg/",
    infantiles: "https://www.instagram.com/infantilescacg/",
    voley: "https://www.instagram.com/cacg.voley/",
  },
} as const;

export const NAV = [
  { href: "/", label: "Inicio" },
  { href: "/club", label: "El club" },
  { href: "/#historia", label: "Historia" },
  { href: "/socios", label: "Socios" },
  { href: "/tienda", label: "Tienda" },
] as const;
