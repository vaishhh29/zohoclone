import React, { useState, useMemo } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    TouchableOpacity, 
    Modal, 
    TextInput, 
    Button, 
    ScrollView,
    Dimensions,
    Image,
} from 'react-native';

// --- Helper Functions ---
const getFormattedDate = (date) => {
    // Ensure padding for single digits (e.g., 01 for Jan)
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getMonthTitle = (date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

// Function to generate the days for a month view (6 weeks)
const generateCalendarDays = (year, month) => {
    // 0 = Jan, 11 = Dec.
    const firstDayOfMonth = new Date(year, month, 1);
    // Find the starting day of the calendar (Sunday)
    const startDate = new Date(firstDayOfMonth);
    startDate.setDate(startDate.getDate() - startDate.getDay()); // Go back to the preceding Sunday
    
    const days = [];
    for (let i = 0; i < 42; i++) { // Generate 6 weeks (6 * 7 = 42 days)
        const currentDay = new Date(startDate);
        currentDay.setDate(currentDay.getDate() + i);
        days.push(currentDay);
    }
    return days;
};


// --- Icon Components (Local PNG Assets) ---
const ArrowLeft = () => (
    <Text style={styles.arrowIcon}>&#x2039;</Text> // Simple left arrow
);
const ArrowRight = () => (
    <Text style={styles.arrowIcon}>&#x203A;</Text> // Simple right arrow
);

// Local PNG assets
const ClockIconAsset = require('../../assets/clock.png');
const MapPinIconAsset = require('../../assets/location.png');

const ClockIconPng = ({ size = 18, color = '#888' }) => (
    <Image 
        source={ClockIconAsset} 
        style={[{ width: size, height: size, tintColor: color, marginRight: 4 }]} 
    />
);

const MapPinIconPng = ({ size = 18, color = '#4CAF50' }) => (
    <Image 
        source={MapPinIconAsset} 
        style={[{ width: size, height: size, tintColor: color, marginRight: 4 }]} 
    />
);


// --- Component Start ---

const colorTags = {
    blue: '#2196F3',
    red: '#F44336',
    green: '#4CAF50',
    purple: '#9C27B0',
    yellow: '#FFC107',
};

// Mock events with full date string (YYYY-MM-DD)
const initialEvents = [
    { id: 1, title: 'Project Deadline', date: '2025-12-05', time: '5:00 PM', color: colorTags.red, location: '' },
    { id: 2, title: 'Client Lunch', date: '2025-12-10', time: '12:30 PM', color: colorTags.green, location: 'The Bistro' },
    { id: 3, title: 'Monthly Review', date: '2025-12-17', time: '2:00 PM', color: colorTags.purple, location: 'Zoom Meeting' },
    { id: 4, title: 'Team Sync', date: '2025-12-02', time: '10:00 AM', color: colorTags.blue, location: 'Office Room A' },
];

const CalendarScreen = () => {
    const [isModalVisible, setIsModalVisible] = useState(false);
    // Use the exact date format in state to avoid date calculation issues
    const [currentMonth, setCurrentMonth] = useState(new Date(2025, 11, 15)); 
    const [selectedDate, setSelectedDate] = useState(new Date(2025, 11, 2)); 
    
    const [newEvent, setNewEvent] = useState({ 
        title: '', 
        time: '', 
        location: '', 
        color: 'blue',
        date: getFormattedDate(new Date(2025, 11, 2)) 
    });
    const [events, setEvents] = useState(initialEvents);
    const [message, setMessage] = useState(null); 

    // --- Date Logic & Generators ---

    const daysInView = useMemo(() => {
        return generateCalendarDays(currentMonth.getFullYear(), currentMonth.getMonth());
    }, [currentMonth]);

    const monthEvents = useMemo(() => {
        // Group events by their date string for quick lookup
        return events.reduce((acc, event) => {
            const key = event.date;
            acc[key] = acc[key] || [];
            acc[key].push(event);
            return acc;
        }, {});
    }, [events]);

    const upcomingEvents = useMemo(() => {
        // Use the current date for 'today'
        const today = getFormattedDate(new Date()); 
        return events
            // Filter out past events
            .filter(event => event.date >= today) 
            // Sort by date then time
            .sort((a, b) => {
                const dateTimeA = new Date(a.date + ' ' + a.time);
                const dateTimeB = new Date(b.date + ' ' + b.time);
                return dateTimeA - dateTimeB;
            });
    }, [events]);

    const handleMonthChange = (direction) => {
        setCurrentMonth(prevDate => {
            const newDate = new Date(prevDate.getFullYear(), prevDate.getMonth() + direction, 1);
            return newDate;
        });
    };

    const handleDayPress = (date) => {
        setSelectedDate(date);
        setNewEvent(prev => ({ 
            ...prev, 
            date: getFormattedDate(date) 
        }));
        setIsModalVisible(true);
    };

    // --- Utility & Handlers ---

    const showMessage = (text, type = 'success') => {
        setMessage({ text, type });
        setTimeout(() => setMessage(null), 3000); 
    };

    const handleAddEvent = () => {
        if (newEvent.title && newEvent.time && newEvent.date) {
            const eventWithId = {
                ...newEvent,
                id: Date.now(), 
                color: colorTags[newEvent.color] 
            };
            
            setEvents([...events, eventWithId]);
            showMessage(`Event added: ${newEvent.title} on ${newEvent.date}`, 'success');

            setIsModalVisible(false);
            setNewEvent({ title: '', time: '', location: '', color: 'blue', date: getFormattedDate(selectedDate) });
        } else {
            showMessage('Please fill in Title, Time, and Date.', 'error');
        }
    };

    // --- Render Components ---

    const renderEventInCell = (event) => (
        <View key={event.id} style={[styles.cellEventTag, { backgroundColor: event.color }]}>
            <Text style={styles.cellEventText}>{event.time.split(' ')[0]}</Text>
        </View>
    );
    
    const renderCalendarDay = (day, index) => {
        const isToday = getFormattedDate(day) === getFormattedDate(new Date());
        const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
        const formattedDate = getFormattedDate(day);
        const dayEvents = monthEvents[formattedDate] || [];

        return (
            <TouchableOpacity
                key={index}
                style={[
                    styles.dayCell, 
                    !isCurrentMonth && styles.dayCellOutsideMonth,
                    isToday && styles.dayCellToday,
                    formattedDate === getFormattedDate(selectedDate) && styles.dayCellSelected
                ]}
                onPress={() => handleDayPress(day)}
            >
                <Text style={[styles.dayNumber, !isCurrentMonth && styles.dayNumberOutsideMonth]}>
                    {day.getDate()}
                </Text>
                <View style={styles.dayEventsContainer}>
                    {dayEvents.slice(0, 2).map(renderEventInCell)}
                    {dayEvents.length > 2 && (
                        <Text style={styles.moreEventsText}>+{dayEvents.length - 2} more</Text>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    const renderUpcomingEventItem = (event) => (
        <View key={event.id} style={styles.upcomingEventCard}>
            <Text style={styles.upcomingEventTitle}>{event.title}</Text>
            
            {/* New: Group time/date and location tightly in a single row */}
            <View style={styles.upcomingEventDetailRow}>
                
                {/* Time & Date Group */}
                <View style={styles.timeGroup}> 
                    <ClockIconPng color='#888' /> 
                    <Text style={styles.upcomingEventDateTime}>
                        {new Date(event.date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })} at {event.time}
                    </Text>
                </View>

                {/* Location Group (Appears right next to time group) */}
                {event.location && (
                    <View style={styles.upcomingEventLocation}>
                        <MapPinIconPng size={18} /> 
                        <Text style={styles.upcomingEventLocationText}>{event.location}</Text>
                    </View>
                )}
            </View>

        </View>
    );

    return (
        <View style={styles.container}>
            {/* Custom Message Box */}
            {message && (
                <View style={[styles.messageBox, message.type === 'error' ? styles.errorBox : styles.successBox]}>
                    <Text style={styles.messageText}>{message.text}</Text>
                </View>
            )}

            {/* Header with Navigation and New Event Button */}
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.newEventButton}
                    onPress={() => handleDayPress(new Date())} // Default to today's date for floating button
                >
                    <Text style={styles.newEventButtonText}>+ New Event</Text>
                </TouchableOpacity>
            </View>

            {/* Scrollable Content */}
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Month Navigation */}
                <View style={styles.monthNavigation}>
                    <TouchableOpacity onPress={() => handleMonthChange(-1)}>
                        <ArrowLeft />
                    </TouchableOpacity>
                    <Text style={styles.monthTitle}>{getMonthTitle(currentMonth)}</Text>
                    <TouchableOpacity onPress={() => handleMonthChange(1)}>
                        <ArrowRight />
                    </TouchableOpacity>
                </View>

                {/* Day Headers (Sun, Mon, Tue, etc.) */}
                <View style={styles.dayHeaders}>
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <Text key={day} style={styles.dayHeaderText}>{day}</Text>
                    ))}
                </View>

                {/* Calendar Grid */}
                <View style={styles.calendarGrid}>
                    {daysInView.map(renderCalendarDay)}
                </View>

                {/* Upcoming Events List */}
                <View style={styles.upcomingEventsSection}>
                    <Text style={styles.upcomingEventsHeader}>Upcoming Events</Text>
                    {upcomingEvents.length > 0 ? (
                        upcomingEvents.map(renderUpcomingEventItem)
                    ) : (
                        <Text style={styles.noEventsText}>No upcoming events found.</Text>
                    )}
                </View>
            </ScrollView>


            {/* --- New Event Modal --- */}
            <Modal
                visible={isModalVisible}
                onRequestClose={() => setIsModalVisible(false)}
                animationType="fade"
                transparent={true}
            >
                <View style={styles.modalBackground}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add Event on {selectedDate.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}</Text>
                            <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                                <Text style={styles.modalCloseButton}>&times;</Text>
                            </TouchableOpacity>
                        </View>
                        
                        <TextInput
                            style={styles.modalInput}
                            placeholder="Event title (required)"
                            placeholderTextColor="#333" 
                            value={newEvent.title}
                            onChangeText={(text) => setNewEvent({...newEvent, title: text})}
                        />
                        <TextInput
                            style={styles.modalInput}
                            placeholder="Time (e.g., 2:00 PM) *"
                            placeholderTextColor="#333" 
                            value={newEvent.time}
                            onChangeText={(text) => setNewEvent({...newEvent, time: text})}
                        />
                        <TextInput
                            style={styles.modalInput}
                            placeholder="Location (Optional)"
                            placeholderTextColor="#333" 
                            value={newEvent.location}
                            onChangeText={(text) => setNewEvent({...newEvent, location: text})}
                        />

                        <Text style={styles.label}>Color Tag:</Text>
                        <View style={styles.colorTagsContainer}>
                            {Object.keys(colorTags).map((colorKey) => (
                            <TouchableOpacity
                                key={colorKey}
                                style={[
                                styles.colorCircle,
                                { backgroundColor: colorTags[colorKey] },
                                newEvent.color === colorKey && styles.selectedColor,
                                ]}
                                onPress={() => setNewEvent({...newEvent, color: colorKey})}
                            />
                            ))}
                        </View>

                        <View style={styles.modalButtons}>
                            <Button title="Cancel" onPress={() => setIsModalVisible(false)} color="#999" />
                            <Button title="Add Event" onPress={handleAddEvent} color="#007bff" />
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const windowWidth = Dimensions.get('window').width;
const dayCellWidth = (windowWidth - 30 - 6) / 7; // windowWidth - padding - borders / 7 days

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollContent: {
        paddingHorizontal: 15,
        paddingBottom: 30,
    },
    // --- Message Box Styles ---
    messageBox: {
        position: 'absolute',
        top: 0, 
        left: 0,
        right: 0,
        padding: 10,
        alignItems: 'center',
        zIndex: 100,
    },
    successBox: {
        backgroundColor: '#4CAF50',
    },
    errorBox: {
        backgroundColor: '#F44336',
    },
    messageText: {
        color: 'white',
        fontWeight: '600',
    },
    // --- Header/Navigation Styles ---
    header: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        backgroundColor: '#fff',
    },
    newEventButton: {
        backgroundColor: '#007bff',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 8,
    },
    newEventButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 16,
    },
    monthNavigation: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        marginTop: 10,
    },
    monthTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
    },
    arrowIcon: {
        fontSize: 30,
        color: '#333',
        fontWeight: '200',
        paddingHorizontal: 10,
    },
    // --- Day Headers ---
    dayHeaders: {
        flexDirection: 'row',
        marginBottom: 5,
    },
    dayHeaderText: {
        width: dayCellWidth,
        textAlign: 'center',
        fontWeight: '600',
        color: '#666',
        fontSize: 13,
    },
    // --- Calendar Grid ---
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderColor: '#ddd',
        marginBottom: 20,
    },
    dayCell: {
        width: dayCellWidth,
        height: windowWidth * 0.12, 
        borderBottomWidth: 1,
        borderRightWidth: 1,
        borderColor: '#ddd',
        padding: 5,
        minHeight: 50,
        backgroundColor: '#fff',
        alignItems: 'flex-end',
    },
    dayCellToday: {
        backgroundColor: '#e3f2fd',
    },
    dayCellOutsideMonth: {
        backgroundColor: '#f9f9f9',
    },
    dayCellSelected: {
        borderColor: '#007bff',
        borderWidth: 2,
    },
    dayNumber: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    dayNumberOutsideMonth: {
        color: '#aaa',
    },
    dayEventsContainer: {
        width: '100%',
        marginTop: 3,
    },
    cellEventTag: {
        borderRadius: 4,
        paddingVertical: 1,
        paddingHorizontal: 3,
        marginBottom: 2,
        alignSelf: 'flex-start',
        maxWidth: '95%',
    },
    cellEventText: {
        fontSize: 10,
        color: 'white',
        fontWeight: 'bold',
    },
    moreEventsText: {
        fontSize: 10,
        color: '#007bff',
        alignSelf: 'flex-start',
        marginTop: 2,
    },

    // --- Upcoming Events List Styles ---
    upcomingEventsSection: {
        marginBottom: 20,
    },
    upcomingEventsHeader: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 15,
        color: '#333',
    },
    upcomingEventCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#eee',
    },
    upcomingEventTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#333',
        marginBottom: 8,
    },
    upcomingEventDetailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
        flexWrap: 'wrap',
    },
    timeGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 15,
    },
    upcomingEventDateTime: {
        fontSize: 13,
        color: '#888',
    },
    upcomingEventLocation: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    upcomingEventLocationText: {
        fontSize: 13,
        color: '#4CAF50',
        fontWeight: '600',
    },
    noEventsText: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
        marginTop: 20,
    },

    // --- Modal Styles ---
    modalBackground: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    modalContent: {
        width: '90%',
        maxWidth: 400,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#333',
    },
    modalCloseButton: {
        fontSize: 28,
        color: '#999',
        fontWeight: '300',
        padding: 5,
    },
    modalInput: {
        height: 48,
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 15,
        marginBottom: 15,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
        color:"black"
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 10,
        marginTop: 5,
    },
    colorTagsContainer: {
        flexDirection: 'row',
        marginBottom: 30,
        justifyContent: 'space-around',
        paddingHorizontal: 10,
    },
    colorCircle: {
        width: 35,
        height: 35,
        borderRadius: 17.5,
        borderWidth: 3,
        borderColor: 'transparent',
        opacity: 0.7,
    },
    selectedColor: {
        borderColor: '#333', 
        opacity: 1,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 10,
        borderRadius:30
    }
});

export default CalendarScreen;