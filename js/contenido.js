/* ============================================================
   CONTENIDO DEL REGALO
   Aquí están todos los textos, la trivia y los nombres de los
   archivos. Para cambiar algo, edita solo este archivo.
   ============================================================ */
const CONTENIDO = {
  bienvenida: `Mi Lulú,

Aunque esta Navidad nos toque estar un poquito lejos, quería encontrar una manera de hacerte sentir cerquita de mí. Así que preparé este rinconcito con muchísimo amor, pensando en ti, en nosotros y en todas esas cositas que hacen que lo nuestro sea tan bonito.

Espero que disfrutes cada pedacito, porque de verdad hice todo esto con muchísimo cariño para ti.

Feliz primera Navidad juntos, mi amor. Ojalá sea la primera de muchísimas más, y que algún día podamos vivirlas todas juntitos. ❤️`,

  foto: 'recursos/imagenes/foto.jpg',

  cancion: {
    youtube: 'uQcIdSgm9y0',
    titulo: 'Te amo',
    artista: 'Willy García',
    tarjeta: `Sé que esta canción es un poquito folclórica, pero siento que su letra alcanza a expresar algunas de las cosas que llevo dentro.

Además, no está de más añadirle un poquito de sabor a este regalo, ¿y qué mejor manera de hacerlo que con algo de salsa, ya que estamos en esa tónica?

Así que esta va para ti, Lulú. ❤️`
  },

  pesebre: `Esta Navidad quería que también hubiera un espacio para recordar por qué celebramos esta fecha: el nacimiento de Jesús.

A veces, entre tantas cosas, regalos y planes, se nos olvida detenernos a pensar en eso. Y creo que es bonito tenerlo presente, agradecer por lo que tenemos y pedirle que nos siga acompañando.

También le pido que nos permita seguir compartiendo muchos momentos juntos. Esta vez nos toca pasar Navidad a la distancia, pero si pudiera pedir algo, sería tenerte aquí conmigo. Te extraño mucho, Juansi. ❤️`,

  audios: ['recursos/audio/voz-1.mp3', 'recursos/audio/voz-2.mp3'],
  musica: 'recursos/audio/musica-navidad.mp3',

  sofa: {
    titulo: 'Nuestra noche perfecta',
    planes: [
      { id: 'peli',   texto: 'Ver una película' },
      { id: 'cocina', texto: 'Cocinar juntos' },
      { id: 'jugar',  texto: 'Jugar' },
      { id: 'comida', texto: 'Pedir comida y quedarnos hablando' }
    ],
    video: 'recursos/video/video.mp4',
    despues: `Para que nunca olvides todos esos momentos bonitos que hemos compartido, las pequeñas cosas que nos hacen felices y cada recuerdo que nos ha traído hasta aquí. Porque al final, son todos esos pedacitos de nosotros los que hacen tan bonito lo que tenemos. ❤️`
  },

  final: `Lulú,

No necesitamos grandes regalos ni cosas extraordinarias para tener una Navidad bonita. Para mí, la felicidad está en las cosas más sencillas: compartir tiempo contigo, reírnos, inventarnos planes, abrazarnos y disfrutar de tenernos el uno al otro.

Esta es nuestra primera Navidad juntos y me emociona demasiado pensar en todas las que todavía nos esperan, en todos los momentos que nos faltan por vivir y en todas las historias que seguiremos construyendo.

Gracias por hacer tan bonita mi vida. Te amo muchísimo. ❤️`,

  trivia: {
    titulo: 'Detalles para ponerte a prueba',
    frase: '10 preguntas, 4 opciones y una sola misión: demostrar qué tanto recuerdas de nosotros. 🤭',
    intro: `A continuación encontrarás una trivia de 10 preguntas sobre nosotros. No creo que se te hagan tan difíciles, pero tampoco te confíes: algunas tienen su truquito y tendrás que recordar detalles bastante específicos.

Y una última cosa: tienes ROTUNDAMENTE PROHIBIDO REVISAR. Nada de buscar pistas ni hacer trampa. Confío en tu memoria. 🤭

¡Mucha suerte!`,
    // "correcta" es la letra de la respuesta. "explicacion" es opcional: si escribes algo, aparece al fallar.
    preguntas: [
      { p: 'Antes de estar juntos, ¿con qué describía ella sus sentimientos?',
        o: ['Figuras', 'Colores', 'Sabores', 'Animales'], correcta: 'B', explicacion: '' },
      { p: '¿A qué estábamos jugando cuando él se atoró con el Chocolisto en mi casa?',
        o: ['A decir la misma palabra.', 'A adivinar qué teníamos pegado en la frente.', 'A pensar en una palabra con las letras de los dos nombres.', 'A ver quién adivinaba primero la palabra del otro.'], correcta: 'C', explicacion: '' },
      { p: '¿Por qué le escribí por primera vez?',
        o: ['Para pedirle unas fotos.', 'Para preguntarle algo específico.', 'Por algo relacionado con programación.', 'Para decirle que ya había llegado.'], correcta: 'B', explicacion: '' },
      { p: '¿Qué pedí en el café el día que nos hicimos novios?',
        o: ['Agua.', 'Limonada.', 'Algo caliente.', 'Jugo de mango.'], correcta: 'D', explicacion: '' },
      { p: '¿Cuál de estos nunca ha sido uno de sus apodos?',
        o: ['Luquepi.', 'Simón.', 'Juanito.', 'Limón.'], correcta: 'A', explicacion: '' },
      { p: '¿Qué percance tuvimos en Centro Chía durante la despedida antes de salir a vacaciones?',
        o: ['Gastamos demasiado dinero.', 'Perdimos dinero.', 'No pudimos retirar dinero.', 'Nos quedamos sin dinero.'], correcta: 'B', explicacion: '' },
      { p: '¿Qué llevaba puesto cuando llegué con mi hermano a Duitama después de no verlo durante todas las vacaciones?',
        o: ['Pantalón negro y camisa blanca.', 'Jean y saco blanco.', 'Pantalón café y camisa blanca.', 'Jean y saco azul.'], correcta: 'D', explicacion: '' },
      { p: 'En el mes en que le di un regalito cada semana, ¿qué le regalé el martes?',
        o: ['Un estuche.', 'Una cerveza.', 'Un cable.', 'Una fotografía.'], correcta: 'A', explicacion: '' },
      { p: '¿Cuándo hablamos por primera vez por redes sociales?',
        o: ['5 de septiembre de 2025.', '29 de agosto de 2025.', '5 de agosto de 2025.', '28 de junio de 2025.'], correcta: 'C', explicacion: '' },
      { p: '¿Qué pijama llevaba puesta el 14 de febrero cuando él llegó temprano a preparar el desayuno?',
        o: ['Snoopy rojo con pantalón azul.', 'Morada con shorts.', 'Rosada con pantalón blanco.', 'Azul con saco de peluche.'], correcta: 'B', explicacion: '' }
    ]
  }
};
