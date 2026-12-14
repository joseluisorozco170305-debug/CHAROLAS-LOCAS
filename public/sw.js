// Solo sirve para mostrar avisos y abrir la página al tocarlos.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((lista) => (lista[0] ? lista[0].focus() : self.clients.openWindow("/"))),
  );
});
