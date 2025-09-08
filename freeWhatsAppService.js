const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

class FreeWhatsAppService {
    constructor() {
        this.lastResponse = null; // Para evitar spam de respuestas
        this.client = new Client({
            authStrategy: new LocalAuth({
                clientId: "medical-ai-assistant"
            }),
            puppeteer: {
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--single-process',
                    '--disable-gpu'
                ]
            }
        });

        this.isReady = false;
        this.initializeClient();
    }

    initializeClient() {
        console.log('🚀 Inicializando WhatsApp gratuito...');

        // Mostrar QR para conectar
        this.client.on('qr', (qr) => {
            console.log('\n📱 ESCANEA ESTE QR CON TU WHATSAPP:');
            console.log('1. Abre WhatsApp en tu teléfono');
            console.log('2. Ve a Configuración > Dispositivos vinculados');
            console.log('3. Toca "Vincular un dispositivo"');
            console.log('4. Escanea este QR:\n');
            
            qrcode.generate(qr, { small: true });
            
            console.log('\n⏳ Esperando que escanees el QR...\n');
        });

        // Cuando se conecte
        this.client.on('ready', () => {
            console.log('✅ WhatsApp conectado y listo!');
            console.log('🎉 Ahora puedes enviar mensajes GRATIS');
            this.isReady = true;
        });

        // Escuchar mensajes entrantes
        this.client.on('message', async (message) => {
            console.log('📨 Mensaje recibido:', message.body);
            console.log('👤 De:', message.from);
            
            // Procesar mensaje entrante con IA
            await this.processIncomingMessage(message);
        });

        // Manejar desconexión
        this.client.on('disconnected', (reason) => {
            console.log('❌ WhatsApp desconectado:', reason);
            this.isReady = false;
        });

        // Inicializar cliente
        this.client.initialize();
    }

    // Formatear número de teléfono para WhatsApp (CORREGIDO)
    formatPhoneNumber(phone) {
        // Remover todos los caracteres no numéricos excepto el +
        let cleanPhone = phone.replace(/[^\d\+]/g, '');
        
        // Si empieza con +52, usar tal como está
        if (cleanPhone.startsWith('+52')) {
            return cleanPhone.replace('+', '') + '@c.us';
        }
        
        // Si empieza con 52 (sin +), verificar longitud correcta
        if (cleanPhone.startsWith('52') && cleanPhone.length >= 12 && cleanPhone.length <= 13) {
            return cleanPhone + '@c.us';
        }
        
        // Si es un número de 10 dígitos (número local mexicano)
        if (cleanPhone.length === 10) {
            return '52' + cleanPhone + '@c.us';
        }
        
        // Si no coincide con ningún patrón, intentar con 52 + número limpio
        const baseNumber = cleanPhone.replace(/^52/, '');
        if (baseNumber.length === 10) {
            return '52' + baseNumber + '@c.us';
        }
        
        console.log('⚠️ Formato de número no reconocido:', phone, '-> limpio:', cleanPhone);
        return cleanPhone + '@c.us';
    }

    // Enviar mensaje
    async sendMessage(to, message) {
        try {
            if (!this.isReady) {
                console.log('⚠️ WhatsApp no está listo. Asegúrate de haber escaneado el QR.');
                return {
                    success: false,
                    error: 'WhatsApp no conectado',
                    message: 'Escanea el QR primero'
                };
            }

            const formattedNumber = this.formatPhoneNumber(to);
            console.log('📱 Enviando mensaje a:', to, '-> formateado:', formattedNumber);
            console.log('💬 Mensaje:', message.substring(0, 50) + '...');

            // Verificar si el número existe en WhatsApp
            const isRegistered = await this.client.isRegisteredUser(formattedNumber);
            if (!isRegistered) {
                console.log('❌ El número no está registrado en WhatsApp:', formattedNumber);
                return {
                    success: false,
                    error: 'Número no registrado en WhatsApp',
                    to: to,
                    formatted: formattedNumber
                };
            }

            // Enviar mensaje
            const response = await this.client.sendMessage(formattedNumber, message);
            
            console.log('✅ Mensaje enviado exitosamente!');
            return {
                success: true,
                id: response.id.id,
                to: formattedNumber,
                timestamp: new Date().toISOString(),
                message: 'Mensaje enviado gratis via WhatsApp Web'
            };

        } catch (error) {
            console.error('❌ Error enviando mensaje:', error.message);
            return {
                success: false,
                error: error.message,
                to: to
            };
        }
    }

    // Enviar confirmación de cita con emojis
    async sendAppointmentConfirmation(patient, appointment) {
        const message = `🏥 *CONFIRMACIÓN DE CITA*

¡Hola ${patient.name}! 👋

Tu cita ha sido agendada exitosamente:

📅 *Fecha:* ${this.formatDate(appointment.date)}
🕐 *Hora:* ${appointment.time}
👨‍⚕️ *Doctor:* Dr. Juan Pérez
📋 *Tipo:* ${appointment.type}
${appointment.notes ? `📝 *Notas:* ${appointment.notes}` : ''}

✅ Por favor responde *"CONFIRMO"* para confirmar tu asistencia.

ℹ️ *Recordatorios importantes:*
• Llega 15 minutos antes
• Trae tu identificación oficial
• Usa cubrebocas

¡Te esperamos! 😊

_Mensaje automático - Sistema IA Médico_`;

        return await this.sendMessage(patient.phone, message);
    }

    // Enviar recordatorio
    async sendAppointmentReminder(patient, appointment) {
        const message = `⏰ *RECORDATORIO DE CITA*

¡Hola ${patient.name}! 👋

Te recordamos tu cita para:

📅 *${this.formatDate(appointment.date)}*
🕐 *${appointment.time}*
👨‍⚕️ *Dr. Juan Pérez*
📋 *${appointment.type}*

📍 *No olvides:*
• Llegar 15 minutos antes ⏰
• Traer identificación oficial 🆔
• Usar cubrebocas 😷

Si no puedes asistir, avísanos por favor 🙏

¡Nos vemos pronto! 😊

_Recordatorio automático - Sistema IA_`;

        return await this.sendMessage(patient.phone, message);
    }

    // Procesar mensajes entrantes con IA básica (MEJORADO)
    async processIncomingMessage(message) {
        const body = message.body.toLowerCase();
        const contact = await message.getContact();
        
        console.log(`📨 Procesando mensaje de ${contact.name || contact.number}`);

        // Evitar responder a mensajes automáticos o del propio bot
        if (message.fromMe || 
            body.includes('mensaje automático') || 
            body.includes('sistema ia médico') ||
            body.includes('_respuesta automática_') ||
            body.includes('_confirmación automática_')) {
            console.log('🤖 Evitando respuesta automática a mensaje del bot');
            return;
        }

        let autoResponse = '';

        // Respuestas más específicas y variadas
        if (body.includes('hola') && !body.includes('confirmo')) {
            autoResponse = `¡Hola! 👋 Soy el asistente virtual del Dr. Juan Pérez.

¿En qué puedo ayudarte?
• Agendar cita
• Información de horarios
• Consultas generales

_Respuesta automática_`;
        }
        else if (body.includes('confirmo') || body === 'si' || body === 'sí') {
            autoResponse = `✅ ¡Perfecto! Tu cita está confirmada.

Te enviaremos un recordatorio 24 horas antes.

Gracias por confirmar tu asistencia.

_Confirmación automática_`;
        }
        else if (body.includes('cita') || body.includes('agendar') || body.includes('reservar')) {
            autoResponse = `📅 Para agendar tu cita necesito:

1️⃣ Fecha que prefieres
2️⃣ Motivo de consulta
3️⃣ Tu nombre completo

También puedes agendar en línea:
http://localhost:3000

_Sistema de citas automático_`;
        }
        else if (body.includes('horario') || body.includes('disponibilidad')) {
            autoResponse = `🕐 *HORARIOS DE ATENCIÓN:*

📅 Lunes a Viernes: 9:00 AM - 6:00 PM
📅 Sábados: 9:00 AM - 2:00 PM
📅 Domingos: Cerrado

📞 Urgencias: 24/7

_Información automática_`;
        }
        else if (body.includes('cancelar') || body.includes('reagendar')) {
            autoResponse = `📞 Para cancelar o reagendar tu cita:

Llama al: 656-123-4567
O envía un mensaje con:
• Tu nombre completo
• Fecha actual de tu cita
• Nueva fecha preferida

_Asistencia para cambios_`;
        }
        else if (body.includes('gracias') || body.includes('thank')) {
            autoResponse = `¡De nada! 😊

Estamos aquí para ayudarte.
¿Hay algo más en lo que pueda asistirte?

_Respuesta cordial_`;
        }
        else {
            // Solo responder una vez cada 5 minutos para evitar spam
            const timestamp = Date.now();
            if (!this.lastResponse || timestamp - this.lastResponse > 300000) {
                this.lastResponse = timestamp;
                autoResponse = `Gracias por tu mensaje. 📝

Un miembro del equipo te responderá pronto.

Para urgencias: 📞 656-123-4567

_Respuesta automática_`;
            } else {
                console.log('🤖 Evitando respuesta repetitiva - última respuesta hace menos de 5 min');
                return;
            }
        }

        // Enviar respuesta con delay para parecer más natural
        setTimeout(async () => {
            try {
                await message.reply(autoResponse);
                console.log('🤖 Respuesta automática enviada:', autoResponse.split('\n')[0]);
            } catch (error) {
                console.error('❌ Error enviando respuesta automática:', error.message);
            }
        }, 2000);
    }

    // Formatear fecha para mostrar
    formatDate(dateString) {
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return new Date(dateString).toLocaleDateString('es-ES', options);
    }

    // Verificar estado de conexión
    getStatus() {
        return {
            connected: this.isReady,
            service: 'WhatsApp Web (Gratuito)',
            cost: '$0.00',
            features: ['Mensajes ilimitados', 'Respuestas automáticas', 'Sin costo mensual'],
            lastResponse: this.lastResponse ? new Date(this.lastResponse).toLocaleString() : 'Nunca'
        };
    }
}

module.exports = FreeWhatsAppService;