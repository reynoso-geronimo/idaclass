import { DEL_CHECKOUT, guardarCuenta } from '@/lib/compra';
import User from '@/models/User';
import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from "next-auth/providers/credentials";
const bcrypt = require('bcrypt');


const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    CredentialsProvider({
      // The name to display on the sign in form (e.g. "Sign in with...")
      name: "Credentials",
      // `credentials` is used to generate a form on the sign in page.
      // You can specify which fields should be submitted, by adding keys to the `credentials` object.
      // e.g. domain, username, password, 2FA token, etc.
      // You can pass any HTML attribute to the <input> tag through the object.
      // credentials: {
      //   username: { label: "Username", type: "text", placeholder: "jsmith" },
      //   password: { label: "Password", type: "password" }
      // },
      async authorize(credentials, req) {

        if (!credentials || !credentials.email || !credentials.password) {
          return null

        }
        // Add logic here to look up the user from the credentials supplied
        if (credentials.method === "login") {
          const dbUser = await User.findOne({
            where: {
              email: credentials.email
            }
          });
          if (dbUser) {

            // La contraseña de las cuentas que creó una compra es el documento: el que escribió en esa compra y, si después lo
            // corrigió en otra, también el nuevo. Vale con puntos o ceros adelante, que no se guardan.
            // La que eligió una persona vale solo como la escribió.
            const conDocumento = dbUser.provider === DEL_CHECKOUT
            const clave = conDocumento ? credentials.password.replace(/\D/g, "").replace(/^0+/, "") : credentials.password
            // Las cuentas de Google pueden no tener contraseña.
            if ((conDocumento && clave === String(dbUser.dni)) || (dbUser.password && bcrypt.compareSync(clave, dbUser.password))) {
              dbUser.name = dbUser.username
              dbUser.given_name = dbUser.given_name
              dbUser.family_name = dbUser.family_name
              dbUser.pais = dbUser.pais
              dbUser.estado_provincia = dbUser.estado_provincia
              dbUser.localidad = dbUser.localidad
              dbUser.direccion = dbUser.direccion
              dbUser.telefono = dbUser.telefono
              dbUser.dni = dbUser.dni
              dbUser.dob = dbUser.dni
              return dbUser
            }
            // Any object returned will be saved in `user` property of the JWT

          } else return null
        }

        if (credentials.method === "register") {
          // La cuenta de una compra que no se pagó se puede tomar: cambian el nombre y la contraseña. El teléfono, el
          // documento y el domicilio quedan, porque el pago puede estar por confirmarse.
          const { usuario, guardada } = await guardarCuenta({
            email: credentials.email,
            username: credentials.given_name + " " + credentials.family_name,
            password: bcrypt.hashSync(credentials.password, 10),
            given_name: credentials.given_name,
            family_name: credentials.family_name,
            provider: null,
          });
          if (!guardada) return null
          usuario.name = usuario.username
          return usuario
        }
        else {
          // If you return null then an error will be displayed advising the user to check their details.
          return null

          // You can also Reject this callback with an Error thus the user will be sent to the error page with the error message as a query parameter
        }
      }
    })
  ], pages: {
    signIn: '/signin'
  }, callbacks: {
    // Deja anotado si entró con Google, que es lo único que confirma que el email es suyo
    // (el registro con contraseña no lo verifica). Lo usa lib/backoffice.js para dar acceso.
    async jwt({ token, account, profile }) {
      if (account) token.google = account.provider === "google" && profile?.email_verified === true;
      return token;
    },
    async session({ session }) {

      try {
        const sessionUser = await User.findOne({ where: { email: session.user.email } });
        session.user = {
          name: sessionUser.username,
          email: sessionUser.email,
          image: sessionUser.image,
          given_name: sessionUser.given_name,
          family_name: sessionUser.family_name,
        }

        return session;
      } catch (error) {
        console.log("Error creando la sesion: ", error.message);
        return error
      }

    },
    async signIn({ user, account, profile, email, credentials }) {

      if (profile) {

        try {
          await guardarCuenta(
            {
              email: profile.email,
              username: profile.name,
              given_name: profile?.given_name,
              family_name: profile?.family_name,
              provider: account.provider
            },
            // La creó una compra sin pagar y ahora ingresó su dueño: ya no se puede tomar ni cambiar sin iniciar sesión.
            // El documento que tiene de contraseña pudo ser de otra persona: deja de servir.
            { provider: account.provider, password: null },
            profile.email_verified === true
          );

          return true
        } catch (error) {
          console.log("Error checking if user exists: ", error.message);
          return false
        }
      }
      if (credentials) {


        return true

      }
    },
  }

}
)

export { handler as GET, handler as POST }