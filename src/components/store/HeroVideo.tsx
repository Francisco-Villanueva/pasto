/**
 * Video de la portada: siempre en reproducción, sin sonido y en bucle, sin controles.
 * En escritorio va a la derecha del texto; en el celular, de fondo en la mitad de abajo.
 */
export function HeroVideo() {
  return (
    <div className="ld-hero__video">
      <video
        src="/video/pasto-hero.mp4"
        poster="/video/pasto-hero-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        disablePictureInPicture
        width={720}
        height={1280}
        aria-label="Burrito de PASTO cortado al medio, con quinoa, verdes, calabaza y cebolla morada"
      />
    </div>
  );
}
