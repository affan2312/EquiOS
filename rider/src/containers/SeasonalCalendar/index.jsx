import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import { getCalendar } from '../../utils/apiServices'
import { useEffect, useState } from 'react'

const events = [
  { title: 'Meeting', start: new Date() }
]

export default function SeasonalCalendar() {
  const [events, setEvents] = useState([])
  const [selectedEvent, setSelectedEvent] = useState(null)

  useEffect(() => {
    getCalendar().then((res) => {
      // Transform the data to match FullCalendar event format
      console.log(res.data.data)
      const formattedEvents = res.data.data
        // .filter(event => new Date(event.date) >= new Date()) // Filter for future events
        .map(event => ({
          title: event.title,
          start: event.date,
          description: event.description,
          extendedProps: { ...event }
        }))
      setEvents(formattedEvents)
    })
  }, [])

  const handleEventClick = (clickInfo) => {
    setSelectedEvent(clickInfo.event.extendedProps)
  }
  

  return (
    <div style={{ margin: '2rem auto', padding: '0 1rem', maxWidth: '1200px' }}>
      {/* <h1>Demo App</h1> */}
      <FullCalendar
        plugins={[dayGridPlugin]}
        initialView='dayGridMonth'
        weekends={true}
        events={events}
        eventContent={renderEventContent}
        eventClick={handleEventClick}
        headerToolbar={{
          left: 'title',
          center: '',
          right: 'prev,next today'
        }}
        height="auto"
        className="seasonal-calendar"
        dayMaxEvents={true}
        eventDisplay="block"
        eventBackgroundColor="#3788d8"
        eventBorderColor="transparent"
        eventTextColor="white"
        titleFormat={{ year: 'numeric', month: 'short' }}
        contentHeight="auto"
        fixedWeekCount={false}
      />

      {/* Updated Modal */}
      {selectedEvent && (
        <div className="event-popup" style={popupStyle}>
          <div className="popup-content" style={{
            ...popupContentStyle,
            backgroundColor: '#ffffff',
            border: 'none',
          }}>
            <button 
              onClick={() => setSelectedEvent(null)} 
              style={{
                ...closeButtonStyle,
                '&:hover': {
                  backgroundColor: '#f0f0f0',
                  color: '#333'
                }
              }}
              aria-label="Close popup"
            >
              ×
            </button>
            <h3 style={{ 
              marginTop: 0, 
              marginBottom: '8px',
              paddingRight: '40px',
              fontSize: '1.5rem',
              color: '#2c3e50'
            }}>
              {selectedEvent.title}
            </h3>
            {selectedEvent.venue && (
              <p style={{
                margin: '0 0 16px',
                color: '#666',
                fontSize: '0.9rem',
                fontStyle: 'italic'
              }}>
                {selectedEvent.venue}
              </p>
            )}
            <p style={{ 
              margin: '8px 0', 
              color: '#505965',
              lineHeight: '1.6',
              fontSize: '1rem'
            }}>
              {selectedEvent.description.split(';').map((part, index, array) => (
                <span key={index}>
                  {part.trim().replace(';', '')}
                  {index < array.length - 1 && <br />}
                </span>
              ))}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

// Styles for the popup
const popupStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
  padding: '1rem'
}

const popupContentStyle = {
  backgroundColor: 'white',
  padding: '24px',
  borderRadius: '12px',
  width: '90%',
  maxWidth: '500px',
  maxHeight: '90vh',
  overflowY: 'auto',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  position: 'relative'
}

const closeButtonStyle = {
  position: 'absolute',
  top: '12px',
  right: '12px',
  padding: '8px',
  backgroundColor: 'transparent',
  color: '#666',
  border: '1px solid #ddd',
  borderRadius: '50%',
  cursor: 'pointer',
  width: '32px',
  height: '32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '18px',
  transition: 'all 0.2s ease'
}

// Update renderEventContent for better event display
function renderEventContent(eventInfo) {
  return (
    <div style={{
      padding: '4px 8px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      fontSize: '0.9em'
    }}>
      <i>{eventInfo.event.title}</i>
    </div>
  )
}

