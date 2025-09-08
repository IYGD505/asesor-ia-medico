const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

// Importar el servicio gratuito de WhatsApp
const FreeWhatsAppService = require('./services/freeWhatsAppService');

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Inicializar servicio de WhatsApp gratuito
let whatsappService = null;
try {
    whatsappService = new FreeWhatsAppService();
} catch (error) {
    console.error('❌ Error inicializando WhatsApp service:', error.message);
    console.log('⚠️ Continuando sin WhatsApp...');
}

// Middleware mejorado
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Configuración de la base de datos
const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'asesor_medico',
    port: process.env.DB_PORT || 3306
};

// Función para conectar a la base de datos
async function connectDB() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log('✅ Conectado a MySQL');
        return connection;
    } catch (error) {
        console.error('❌ Error conectando a MySQL:', error.message);
        return null;
    }
}

// RUTAS BÁSICAS

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ 
        message: '🏥 Asesor IA Médico - API funcionando!',
        version: '2.1.0',
        whatsapp: whatsappService ? 'WhatsApp Gratuito Integrado' : 'WhatsApp no disponible',
        status: 'active',
        timestamp: new Date().toISOString()
    });
});

// Ruta de estado del WhatsApp
app.get('/api/whatsapp/status', (req, res) => {
    if (!whatsappService) {
        return res.json({
            connected: false,
            service: 'WhatsApp no inicializado',
            error: 'Servicio no disponible'
        });
    }
    
    const status = whatsappService.getStatus();
    res.json(status);
});

// Ruta de salud del sistema
app.get('/api/health', async (req, res) => {
    try {
        const db = await connectDB();
        const whatsappStatus = whatsappService ? whatsappService.getStatus() : { connected: false };
        
        if (db) {
            await db.end();
            res.json({ 
                status: 'healthy',
                database: 'connected',
                whatsapp: whatsappStatus,
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(500).json({ 
                status: 'unhealthy',
                database: 'disconnected',
                whatsapp: whatsappStatus,
                timestamp: new Date().toISOString()
            });
        }
    } catch (error) {
        res.status(500).json({ 
            status: 'error',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Obtener todas las citas
app.get('/api/appointments', async (req, res) => {
    try {
        console.log('📅 Solicitando citas...');
        const db = await connectDB();
        if (!db) {
            return res.status(500).json({ error: 'Error de conexión a la base de datos' });
        }

        const [rows] = await db.execute(`
            SELECT 
                a.id,
                DATE_FORMAT(a.appointment_date, '%Y-%m-%d') as date,
                TIME_FORMAT(a.appointment_time, '%H:%i') as time,
                a.appointment_type as type,
                a.status,
                a.notes,
                p.name as patient_name,
                p.phone as patient_phone,
                d.name as doctor_name
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            JOIN doctors d ON a.doctor_id = d.id
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
        `);

        await db.end();
        console.log(`✅ Enviando ${rows.length} citas`);
        res.json(rows);
    } catch (error) {
        console.error('❌ Error obteniendo citas:', error);
        res.status(500).json({ error: 'Error interno del servidor', details: error.message });
    }
});

// Obtener todos los pacientes
app.get('/api/patients', async (req, res) => {
    try {
        console.log('👥 Solicitando pacientes...');
        const db = await connectDB();
        if (!db) {
            return res.status(500).json({ error: 'Error de conexión a la base de datos' });
        }

        const [rows] = await db.execute('SELECT * FROM patients ORDER BY name');
        await db.end();
        console.log(`✅ Enviando ${rows.length} pacientes`);
        res.json(rows);
    } catch (error) {
        console.error('❌ Error obteniendo pacientes:', error);
        res.status(500).json({ error: 'Error interno del servidor', details: error.message });
    }
});

// Crear nueva cita con WhatsApp automático
app.post('/api/appointments', async (req, res) => {
    try {
        console.log('📝 Creando nueva cita...');
        console.log('Datos recibidos:', req.body);
        
        const { patient_name, patient_phone, date, time, type, notes } = req.body;
        
        // Validar datos requeridos
        if (!patient_name || !patient_phone || !date || !time) {
            return res.status(400).json({ 
                error: 'Faltan datos requeridos',
                required: ['patient_name', 'patient_phone', 'date', 'time']
            });
        }
        
        const db = await connectDB();
        if (!db) {
            return res.status(500).json({ error: 'Error de conexión a la base de datos' });
        }

        // Primero verificar si el paciente existe
        let [patients] = await db.execute('SELECT id FROM patients WHERE phone = ?', [patient_phone]);
        
        let patient_id;
        if (patients.length === 0) {
            console.log('👤 Creando nuevo paciente...');
            const [result] = await db.execute(
                'INSERT INTO patients (name, phone) VALUES (?, ?)',
                [patient_name, patient_phone]
            );
            patient_id = result.insertId;
            console.log(`✅ Paciente creado con ID: ${patient_id}`);
        } else {
            patient_id = patients[0].id;
            console.log(`👤 Paciente existente ID: ${patient_id}`);
        }

        // Crear la cita
        console.log('📅 Creando cita...');
        const [appointmentResult] = await db.execute(
            `INSERT INTO appointments (doctor_id, patient_id, appointment_date, appointment_time, appointment_type, notes) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [1, patient_id, date, time, type || 'Consulta General', notes || '']
        );

        let whatsappResult = { success: false, message: 'WhatsApp no disponible' };

        // Enviar WhatsApp de confirmación GRATUITO
        if (whatsappService) {
            console.log('📱 Enviando WhatsApp de confirmación...');
            const appointment = {
                date: date,
                time: time,
                type: type || 'Consulta General',
                notes: notes
            };
            
            const patient = {
                name: patient_name,
                phone: patient_phone
            };

            try {
                whatsappResult = await whatsappService.sendAppointmentConfirmation(patient, appointment);
            } catch (whatsappError) {
                console.error('❌ Error enviando WhatsApp:', whatsappError.message);
                whatsappResult = { success: false, error: whatsappError.message };
            }
        }
        
        // Guardar el mensaje en la base de datos
        try {
            const messageText = whatsappResult.success ? 
                'Confirmación de cita enviada exitosamente' : 
                `Error enviando WhatsApp: ${whatsappResult.error || 'Servicio no disponible'}`;
                
            await db.execute(
                'INSERT INTO whatsapp_messages (patient_id, phone, message_text, message_type, is_from_ai) VALUES (?, ?, ?, ?, ?)',
                [patient_id, patient_phone, messageText, 'outgoing', true]
            );
        } catch (dbError) {
            console.warn('⚠️ Error guardando mensaje en BD:', dbError.message);
        }

        await db.end();
        console.log(`✅ Cita creada con ID: ${appointmentResult.insertId}`);
        console.log(`📱 WhatsApp: ${whatsappResult.success ? 'Enviado' : 'Error - ' + (whatsappResult.error || 'No disponible')}`);

        res.json({ 
            success: true,
            message: 'Cita creada exitosamente',
            appointment_id: appointmentResult.insertId,
            patient_id: patient_id,
            whatsapp: whatsappResult
        });
    } catch (error) {
        console.error('❌ Error creando cita:', error);
        res.status(500).json({ 
            error: 'Error interno del servidor', 
            details: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// Enviar recordatorio manual
app.post('/api/whatsapp/reminder', async (req, res) => {
    try {
        const { appointment_id } = req.body;
        
        if (!appointment_id) {
            return res.status(400).json({ error: 'appointment_id es requerido' });
        }

        if (!whatsappService) {
            return res.status(503).json({ error: 'Servicio de WhatsApp no disponible' });
        }

        const db = await connectDB();
        if (!db) {
            return res.status(500).json({ error: 'Error de conexión a la base de datos' });
        }

        // Obtener datos de la cita
        const [appointments] = await db.execute(`
            SELECT 
                a.appointment_date as date,
                a.appointment_time as time,
                a.appointment_type as type,
                a.notes,
                p.name as patient_name,
                p.phone as patient_phone,
                p.id as patient_id
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            WHERE a.id = ?
        `, [appointment_id]);

        if (appointments.length === 0) {
            await db.end();
            return res.status(404).json({ error: 'Cita no encontrada' });
        }

        const appointment = appointments[0];
        const patient = {
            name: appointment.patient_name,
            phone: appointment.patient_phone
        };

        // Enviar recordatorio
        console.log('📱 Enviando recordatorio...');
        let whatsappResult;
        try {
            whatsappResult = await whatsappService.sendAppointmentReminder(patient, appointment);
        } catch (whatsappError) {
            console.error('❌ Error enviando recordatorio:', whatsappError.message);
            whatsappResult = { success: false, error: whatsappError.message };
        }

        // Guardar en base de datos
        try {
            const messageText = whatsappResult.success ? 
                'Recordatorio de cita enviado exitosamente' : 
                `Error enviando recordatorio: ${whatsappResult.error}`;
                
            await db.execute(
                'INSERT INTO whatsapp_messages (patient_id, phone, message_text, message_type, is_from_ai) VALUES (?, ?, ?, ?, ?)',
                [appointment.patient_id, patient.phone, messageText, 'outgoing', true]
            );
        } catch (dbError) {
            console.warn('⚠️ Error guardando recordatorio en BD:', dbError.message);
        }

        await db.end();

        res.json({
            success: true,
            message: whatsappResult.success ? 'Recordatorio enviado' : 'Error enviando recordatorio',
            whatsapp: whatsappResult
        });

    } catch (error) {
        console.error('❌ Error enviando recordatorio:', error);
        res.status(500).json({ 
            error: 'Error interno del servidor',
            details: error.message
        });
    }
});

// Obtener mensajes de WhatsApp
app.get('/api/whatsapp/messages', async (req, res) => {
    try {
        console.log('💬 Solicitando mensajes...');
        const db = await connectDB();
        if (!db) {
            return res.status(500).json({ error: 'Error de conexión a la base de datos' });
        }

        const [rows] = await db.execute(`
            SELECT 
                wm.id,
                wm.phone,
                wm.message_text,
                wm.message_type,
                wm.is_from_ai,
                DATE_FORMAT(wm.sent_at, '%Y-%m-%d %H:%i:%s') as sent_at,
                p.name as patient_name
            FROM whatsapp_messages wm
            LEFT JOIN patients p ON wm.patient_id = p.id
            ORDER BY wm.sent_at DESC
            LIMIT 50
        `);

        await db.end();
        console.log(`✅ Enviando ${rows.length} mensajes`);
        res.json(rows);
    } catch (error) {
        console.error('❌ Error obteniendo mensajes:', error);
        res.status(500).json({ error: 'Error interno del servidor', details: error.message });
    }
});

// Middleware de manejo de errores global
app.use((err, req, res, next) => {
    console.error('❌ Error no manejado:', err);
    res.status(500).json({
        error: 'Error interno del servidor',
        message: err.message,
        timestamp: new Date().toISOString()
    });
});

// Middleware para rutas no encontradas
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Ruta no encontrada',
        path: req.originalUrl,
        method: req.method
    });
});

// Función para limpiar procesos al cerrar
process.on('SIGINT', () => {
    console.log('\n🛑 Cerrando servidor...');
    if (whatsappService && whatsappService.client) {
        whatsappService.client.destroy();
    }
    process.exit(0);
});

// Iniciar el servidor
app.listen(PORT, async () => {
    console.log('\n🚀 =========================================');
    console.log(`   Servidor corriendo en puerto ${PORT}`);
    console.log('   http://localhost:' + PORT);
    console.log('🏥 Asesor IA Médico v2.1 - WHATSAPP GRATIS');
    console.log('=========================================');
    console.log('📱 WhatsApp: ' + (whatsappService ? 'Inicializando...' : 'No disponible'));
    if (whatsappService) {
        console.log('   1. Escanea el QR que aparecerá');
        console.log('   2. ¡Mensajes GRATIS ilimitados!');
    }
    console.log('=========================================\n');
    
    // Probar conexión a la base de datos
    const db = await connectDB();
    if (db) {
        await db.end();
    } else {
        console.log('⚠️  ADVERTENCIA: No se pudo conectar a la base de datos');
    }
});