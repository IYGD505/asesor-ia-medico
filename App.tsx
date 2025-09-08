import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, User, Phone, MessageCircle, Bell, Plus, Bot, Send } from 'lucide-react';
import './App.css';

// Configuración de la API
const API_BASE_URL = 'http://localhost:3001/api';

// Tipos TypeScript
interface Appointment {
  id: number;
  date: string;
  time: string;
  type: string;
  status: string;
  notes: string;
  patient_name: string;
  patient_phone: string;
  doctor_name: string;
}

interface Patient {
  id: number;
  name: string;
  phone: string;
  email: string;
}

interface WhatsAppMessage {
  id: number;
  phone: string;
  message_text: string;
  message_type: 'incoming' | 'outgoing';
  is_from_ai: boolean;
  sent_at: string;
  patient_name?: string;
}

interface NewAppointment {
  patient_name: string;
  patient_phone: string;
  date: string;
  time: string;
  type: string;
  notes: string;
}

const MedicalAIAssistant: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [messages, setMessages] = useState<WhatsAppMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [newAppointment, setNewAppointment] = useState<NewAppointment>({
    patient_name: '',
    patient_phone: '',
    date: '',
    time: '',
    type: '',
    notes: ''
  });

  // Cargar datos iniciales
  useEffect(() => {
    loadAppointments();
    loadPatients();
    loadMessages();
  }, []);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/appointments`);
      setAppointments(response.data);
    } catch (error) {
      console.error('Error cargando citas:', error);
      alert('Error cargando las citas');
    } finally {
      setLoading(false);
    }
  };

  const loadPatients = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patients`);
      setPatients(response.data);
    } catch (error) {
      console.error('Error cargando pacientes:', error);
    }
  };

  const loadMessages = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/whatsapp/messages`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error cargando mensajes:', error);
    }
  };

  const handleCreateAppointment = async () => {
    if (!newAppointment.patient_name || !newAppointment.date || !newAppointment.time) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${API_BASE_URL}/appointments`, newAppointment);
      
      // Enviar WhatsApp automático
      const message = `Hola ${newAppointment.patient_name},\n\nTu cita ha sido agendada para:\n📅 ${newAppointment.date}\n🕐 ${newAppointment.time}\n📋 ${newAppointment.type}\n\nPor favor responde "SÍ" para confirmar tu asistencia.`;
      
      await axios.post(`${API_BASE_URL}/whatsapp/send`, {
        phone: newAppointment.patient_phone,
        message: message
      });

      alert('✅ Cita creada y WhatsApp enviado exitosamente!');
      
      // Limpiar formulario y recargar datos
      setNewAppointment({
        patient_name: '',
        patient_phone: '',
        date: '',
        time: '',
        type: '',
        notes: ''
      });
      
      await loadAppointments();
      await loadMessages();
      setActiveTab('appointments');
      
    } catch (error) {
      console.error('Error creando cita:', error);
      alert('Error creando la cita');
    } finally {
      setLoading(false);
    }
  };

  const sendWhatsAppReminder = async (appointment: Appointment) => {
    try {
      const message = `Recordatorio:\n\nHola ${appointment.patient_name}, tienes una cita:\n📅 ${appointment.date}\n🕐 ${appointment.time}\n📋 ${appointment.type}\n\nPor favor llega 15 minutos antes.`;
      
      await axios.post(`${API_BASE_URL}/whatsapp/send`, {
        phone: appointment.patient_phone,
        message: message
      });

      alert(`📱 Recordatorio enviado a ${appointment.patient_name}`);
      await loadMessages();
    } catch (error) {
      console.error('Error enviando recordatorio:', error);
      alert('Error enviando el recordatorio');
    }
  };

  // Estadísticas para el dashboard
  const todayAppointments = appointments.filter(apt => apt.date === new Date().toISOString().split('T')[0]);
  const confirmedAppointments = appointments.filter(apt => apt.status === 'confirmed');
  const pendingAppointments = appointments.filter(apt => apt.status === 'pending');

  const Dashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-600 text-sm font-medium">Citas Hoy</p>
              <p className="text-3xl font-bold text-blue-900">{todayAppointments.length}</p>
            </div>
            <Calendar className="h-10 w-10 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-600 text-sm font-medium">Confirmadas</p>
              <p className="text-3xl font-bold text-green-900">{confirmedAppointments.length}</p>
            </div>
            <User className="h-10 w-10 text-green-500" />
          </div>
        </div>
        
        <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-600 text-sm font-medium">Pendientes</p>
              <p className="text-3xl font-bold text-yellow-900">{pendingAppointments.length}</p>
            </div>
            <Clock className="h-10 w-10 text-yellow-500" />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Bot className="h-5 w-5 text-blue-500" />
          Estado del Asistente de IA
        </h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm">Backend conectado y funcionando</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm">Base de datos MySQL activa</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
            <span className="text-sm">WhatsApp en modo simulación</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4">Próximas Citas</h3>
        {loading ? (
          <div className="text-center py-4">
            <div className="animate-pulse">Cargando...</div>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.slice(0, 5).map((apt) => (
              <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <User className="h-8 w-8 text-gray-400" />
                  <div>
                    <p className="font-medium">{apt.patient_name}</p>
                    <p className="text-sm text-gray-600">{apt.date} • {apt.time}</p>
                  </div>
                </div>
                <button 
                  onClick={() => sendWhatsAppReminder(apt)}
                  className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 flex items-center gap-1"
                >
                  <Bell className="h-3 w-3" />
                  Recordatorio
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const AppointmentsTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Gestión de Citas</h2>
        <button 
          onClick={() => setActiveTab('new-appointment')}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Nueva Cita
        </button>
      </div>

      <div className="bg-white rounded-lg border overflow-hidden">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-pulse">Cargando citas...</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paciente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hora</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {appointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium">{apt.patient_name}</p>
                        <p className="text-sm text-gray-500">{apt.patient_phone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">{apt.date}</td>
                    <td className="px-6 py-4 text-sm">{apt.time}</td>
                    <td className="px-6 py-4 text-sm">{apt.type}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        apt.status === 'confirmed' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {apt.status === 'confirmed' ? 'Confirmada' : 'Pendiente'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => sendWhatsAppReminder(apt)}
                        className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
                      >
                        <MessageCircle className="h-3 w-3" />
                        WhatsApp
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  const NewAppointmentTab = () => (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white p-6 rounded-lg border">
        <h2 className="text-xl font-bold mb-6">Agendar Nueva Cita</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre del Paciente *
            </label>
            <input
              type="text"
              value={newAppointment.patient_name}
              onChange={(e) => setNewAppointment({...newAppointment, patient_name: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Ej: María González"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono WhatsApp *
            </label>
            <input
              type="tel"
              value={newAppointment.patient_phone}
              onChange={(e) => setNewAppointment({...newAppointment, patient_phone: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="+52 656 123 4567"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha *
            </label>
            <input
              type="date"
              value={newAppointment.date}
              onChange={(e) => setNewAppointment({...newAppointment, date: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hora *
            </label>
            <input
              type="time"
              value={newAppointment.time}
              onChange={(e) => setNewAppointment({...newAppointment, time: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Consulta
            </label>
            <select
              value={newAppointment.type}
              onChange={(e) => setNewAppointment({...newAppointment, type: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Seleccionar tipo</option>
              <option value="Primera Consulta">Primera Consulta</option>
              <option value="Consulta General">Consulta General</option>
              <option value="Seguimiento">Seguimiento</option>
              <option value="Control">Control</option>
              <option value="Urgencia">Urgencia</option>
            </select>
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas
            </label>
            <textarea
              value={newAppointment.notes}
              onChange={(e) => setNewAppointment({...newAppointment, notes: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
              placeholder="Motivo de la consulta o notas adicionales..."
            />
          </div>
        </div>
        
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleCreateAppointment}
            disabled={loading}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2 disabled:bg-gray-400"
          >
            <Plus className="h-4 w-4" />
            {loading ? 'Creando...' : 'Agendar y Enviar WhatsApp'}
          </button>
          <button
            onClick={() => setActiveTab('appointments')}
            className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );

  const WhatsAppTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border">
        <div className="p-4 border-b bg-green-500 text-white rounded-t-lg">
          <h3 className="font-semibold flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Mensajes WhatsApp (Simulados)
          </h3>
        </div>
        <div className="p-4">
          {loading ? (
            <div className="text-center py-4">
              <div className="animate-pulse">Cargando mensajes...</div>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-lg ${
                    msg.message_type === 'outgoing' 
                      ? 'bg-blue-100 ml-8' 
                      : 'bg-gray-100 mr-8'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">
                      {msg.patient_name || msg.phone}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(msg.sent_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm">{msg.message_text}</p>
                  {msg.is_from_ai && (
                    <span className="text-xs text-blue-600">🤖 Respuesta automática</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Bot className="h-8 w-8 text-blue-500" />
              <h1 className="text-xl font-bold text-gray-900">
                Asesor de IA Médico - REAL
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">
                {loading ? 'Procesando...' : 'Sistema Activo'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <nav className="flex space-x-1 bg-white p-1 rounded-lg border">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Calendar },
              { id: 'appointments', label: 'Citas', icon: Clock },
              { id: 'new-appointment', label: 'Nueva Cita', icon: Plus },
              { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-500 text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'appointments' && <AppointmentsTab />}
          {activeTab === 'new-appointment' && <NewAppointmentTab />}
          {activeTab === 'whatsapp' && <WhatsAppTab />}
        </div>
      </div>
    </div>
  );
};

export default MedicalAIAssistant;