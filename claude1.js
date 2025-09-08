import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Phone, MessageCircle, Bell, Plus, Search, Send, Bot } from 'lucide-react';

const MedicalAIAssistant = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [appointments, setAppointments] = useState([
    {
      id: 1,
      patient: 'María García',
      phone: '+52 656 123 4567',
      date: '2025-09-08',
      time: '10:00',
      type: 'Consulta General',
      status: 'confirmada',
      notes: 'Control de presión arterial'
    },
    {
      id: 2,
      patient: 'Juan Pérez',
      phone: '+52 656 234 5678',
      date: '2025-09-08',
      time: '11:30',
      type: 'Seguimiento',
      status: 'pendiente',
      notes: 'Revisión de estudios de laboratorio'
    },
    {
      id: 3,
      patient: 'Ana López',
      phone: '+52 656 345 6789',
      date: '2025-09-09',
      time: '09:00',
      type: 'Primera Consulta',
      status: 'confirmada',
      notes: 'Dolor abdominal'
    }
  ]);

  const [messages, setMessages] = useState([
    {
      id: 1,
      patient: 'María García',
      phone: '+52 656 123 4567',
      lastMessage: 'Gracias por confirmar mi cita, nos vemos el lunes.',
      time: '14:30',
      isFromPatient: true
    },
    {
      id: 2,
      patient: 'Juan Pérez',
      phone: '+52 656 234 5678',
      lastMessage: '¿Podría cambiar mi cita para más tarde?',
      time: '13:45',
      isFromPatient: true
    }
  ]);

  const [newAppointment, setNewAppointment] = useState({
    patient: '',
    phone: '',
    date: '',
    time: '',
    type: '',
    notes: ''
  });

  const [chatMessage, setChatMessage] = useState('');
  const [selectedChat, setSelectedChat] = useState(null);
  const [aiResponses] = useState([
    "¡Hola! Soy el asistente del Dr. [Nombre]. ¿En qué puedo ayudarte hoy?",
    "Perfecto, he agendado tu cita para el [fecha] a las [hora]. Te enviaré un recordatorio 24 horas antes.",
    "Tu cita está confirmada. Por favor llega 15 minutos antes para el registro.",
    "He reagendado tu cita según tu solicitud. La nueva fecha es [fecha] a las [hora].",
    "Recordatorio: Tienes una cita mañana a las [hora]. ¿Puedes confirmar tu asistencia?"
  ]);

  const handleCreateAppointment = () => {
    if (newAppointment.patient && newAppointment.date && newAppointment.time) {
      const appointment = {
        id: appointments.length + 1,
        ...newAppointment,
        status: 'pendiente'
      };
      setAppointments([...appointments, appointment]);
      setNewAppointment({
        patient: '',
        phone: '',
        date: '',
        time: '',
        type: '',
        notes: ''
      });
      
      // Simular envío automático de WhatsApp
      setTimeout(() => {
        alert(`✅ WhatsApp automático enviado a ${appointment.patient}: "Su cita ha sido agendada para el ${appointment.date} a las ${appointment.time}. Confirme su asistencia respondiendo SÍ."`);
      }, 1000);
    }
  };

  const sendAutomaticReminder = (appointment) => {
    alert(`📱 Recordatorio automático enviado a ${appointment.patient}:\n\n"Hola ${appointment.patient}, tienes una cita mañana ${appointment.date} a las ${appointment.time} para ${appointment.type}. Por favor confirma tu asistencia."`);
  };

  const handleSendMessage = () => {
    if (chatMessage && selectedChat) {
      // Simular respuesta automática de la IA
      setTimeout(() => {
        const randomResponse = aiResponses[Math.floor(Math.random() * aiResponses.length)];
        alert(`🤖 IA Respuesta automática enviada:\n\n"${randomResponse}"`);
        setChatMessage('');
      }, 1000);
    }
  };

  const Dashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-600 text-sm font-medium">Citas Hoy</p>
              <p className="text-3xl font-bold text-blue-900">3</p>
            </div>
            <Calendar className="h-10 w-10 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-600 text-sm font-medium">Confirmadas</p>
              <p className="text-3xl font-bold text-green-900">2</p>
            </div>
            <User className="h-10 w-10 text-green-500" />
          </div>
        </div>
        
        <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-600 text-sm font-medium">Pendientes</p>
              <p className="text-3xl font-bold text-yellow-900">1</p>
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
            <span className="text-sm">WhatsApp conectado y activo</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm">Recordatorios automáticos activados</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm">Respuestas inteligentes funcionando</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4">Próximas Citas</h3>
        <div className="space-y-3">
          {appointments.slice(0, 3).map((apt) => (
            <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <User className="h-8 w-8 text-gray-400" />
                <div>
                  <p className="font-medium">{apt.patient}</p>
                  <p className="text-sm text-gray-600">{apt.date} • {apt.time}</p>
                </div>
              </div>
              <button 
                onClick={() => sendAutomaticReminder(apt)}
                className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 flex items-center gap-1"
              >
                <Bell className="h-3 w-3" />
                Recordatorio
              </button>
            </div>
          ))}
        </div>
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
                      <p className="font-medium">{apt.patient}</p>
                      <p className="text-sm text-gray-500">{apt.phone}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{apt.date}</td>
                  <td className="px-6 py-4 text-sm">{apt.time}</td>
                  <td className="px-6 py-4 text-sm">{apt.type}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      apt.status === 'confirmada' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {apt.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => sendAutomaticReminder(apt)}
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
              Nombre del Paciente
            </label>
            <input
              type="text"
              value={newAppointment.patient}
              onChange={(e) => setNewAppointment({...newAppointment, patient: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Ej: María González"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono WhatsApp
            </label>
            <input
              type="tel"
              value={newAppointment.phone}
              onChange={(e) => setNewAppointment({...newAppointment, phone: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="+52 656 123 4567"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha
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
              Hora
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
              rows="3"
              placeholder="Motivo de la consulta o notas adicionales..."
            />
          </div>
        </div>
        
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleCreateAppointment}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Agendar y Enviar WhatsApp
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-96">
      <div className="bg-white rounded-lg border">
        <div className="p-4 border-b bg-green-500 text-white rounded-t-lg">
          <h3 className="font-semibold flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Conversaciones WhatsApp
          </h3>
        </div>
        <div className="h-80 overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              onClick={() => setSelectedChat(msg)}
              className={`p-4 border-b hover:bg-gray-50 cursor-pointer ${
                selectedChat?.id === msg.id ? 'bg-blue-50 border-blue-200' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{msg.patient}</p>
                  <p className="text-sm text-gray-600">{msg.phone}</p>
                </div>
                <span className="text-xs text-gray-500">{msg.time}</span>
              </div>
              <p className="text-sm text-gray-800 mt-1 truncate">{msg.lastMessage}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <div className="p-4 border-b bg-gray-100 rounded-t-lg">
          <h3 className="font-semibold flex items-center gap-2">
            <Bot className="h-5 w-5" />
            {selectedChat ? `Chat con ${selectedChat.patient}` : 'Selecciona una conversación'}
          </h3>
        </div>
        <div className="h-64 p-4 overflow-y-auto bg-gray-50">
          {selectedChat ? (
            <div className="space-y-3">
              <div className="bg-white p-3 rounded-lg ml-8 shadow-sm">
                <p className="text-sm">{selectedChat.lastMessage}</p>
                <span className="text-xs text-gray-500">{selectedChat.time}</span>
              </div>
              <div className="bg-blue-500 text-white p-3 rounded-lg mr-8 shadow-sm">
                <p className="text-sm">🤖 ¡Hola! Soy el asistente del Doctor. He recibido tu mensaje y lo estoy procesando...</p>
                <span className="text-xs text-blue-100">Respuesta automática</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Selecciona una conversación para ver los mensajes</p>
            </div>
          )}
        </div>
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder={selectedChat ? "Respuesta automática de IA..." : "Selecciona un chat primero"}
              disabled={!selectedChat}
            />
            <button
              onClick={handleSendMessage}
              disabled={!selectedChat || !chatMessage}
              className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            💡 Las respuestas se envían automáticamente usando IA
          </p>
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
                Asesor de IA Médico
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Sistema Activo</span>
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
              { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
              { id: 'new-appointment', label: 'Nueva Cita', icon: Plus }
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