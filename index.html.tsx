import React, { useState, useEffect, useRef } from 'react';

// --- THEME ENGINE ---
const themes = {
  light: {
    bg: '#F2F4F7', card: '#FFFFFF', text: '#101828', subText: '#667085', accent: '#007AFF', success: '#12B76A', border: '#E4E7EC', dangerBg: '#FEF3F2', dangerText: '#F04438', tabBar: '#FFFFFF', navIconActive: '#007AFF', navIconInactive: '#98A2B3'
  },
  dark: {
    bg: '#0F0F0F', card: '#1C1C1E', text: '#F2F4F7', subText: '#98A2B3', accent: '#2196F3', success: '#17B26A', border: '#2C2C2E', dangerBg: '#2A1215', dangerText: '#F04438', tabBar: '#1C1C1E', navIconActive: '#60A5FA', navIconInactive: '#475467'
  }
};

// --- MOCK DATA ---
const initialTasks = [
  { id: '1', title: 'Morning Meditation', time: '07:00 AM', category: 'Health', status: 'completed', icon: '🧘' },
  { id: '2', title: 'Deep Work Session', time: '09:00 AM', category: 'Work', status: 'completed', icon: '💻' },
  { id: '3', title: 'Team Standup', time: '11:00 AM', category: 'Work', status: 'pending', icon: '👥' },
];

const initialAddictions = [];

// --- HELPER FUNCTIONS ---
const getDaysSince = (dateTimestamp) => {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.floor((new Date().getTime() - dateTimestamp) / oneDay);
};

// --- ANIMATION COMPONENT ---
const PulsingBadge = ({ children, theme }) => {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const interval = setInterval(() => {
      setScale(s => s === 1 ? 1.05 : 1);
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ 
      ...styles.milestoneBadge, 
      backgroundColor: theme.bg, 
      transform: `scale(${scale})`,
      transition: 'transform 0.8s ease-in-out'
    }}>
      {children}
    </div>
  );
};

// --- COMPONENTS ---

// 1. HOME SCREEN
const HomeScreen = ({ tasks, toggleTask, setTaskModalVisible, theme }) => {
  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const progress = Math.round((completedCount / tasks.length) * 100) || 0;

  return (
    <div style={styles.screenContainer}>
      <div style={styles.header}>
        <div>
          <div style={{ ...styles.greeting, color: theme.text }}>Today</div>
          <div style={{ ...styles.subGreeting, color: theme.subText }}>Keep your momentum.</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent:'center', height: 50, width: 50, borderRadius: 25, border: `3px solid ${theme.border}` }}>
          <div style={{ fontSize: 12, fontWeight:'bold', color: theme.accent}}>{progress}%</div>
        </div>
      </div>
      
      <div style={styles.listContent}>
        {tasks.map((item, index) => {
          const isLast = index === tasks.length - 1;
          const isCompleted = item.status === 'completed';
          return (
            <div key={item.id} style={styles.timelineRow}>
              <div style={styles.timelineContainer}>
                <div style={{ ...styles.timelineDot, backgroundColor: isCompleted ? theme.success : theme.border }} />
                {!isLast && <div style={{ ...styles.timelineLine, backgroundColor: theme.border }} />}
              </div>
              <div 
                style={{ 
                  ...styles.card, 
                  backgroundColor: isCompleted ? (theme.bg === '#0F0F0F' ? '#052e16' : '#ECFDF3') : theme.card, 
                  border: `1px solid ${theme.border}`,
                  cursor: 'pointer'
                }} 
                onClick={() => toggleTask(item.id)}
              >
                <div>
                  <div style={{ ...styles.timeText, color: theme.subText }}>{item.time}</div>
                  <div style={{ 
                    ...styles.taskTitle, 
                    color: isCompleted ? theme.subText : theme.text, 
                    textDecoration: isCompleted ? 'line-through' : 'none' 
                  }}>{item.title}</div>
                </div>
                <div style={styles.icon}>{isCompleted ? '✅' : item.icon}</div>
              </div>
            </div>
          );
        })}
      </div>
      
      <button style={{ ...styles.fab, backgroundColor: theme.text }} onClick={() => setTaskModalVisible(true)}>
        <div style={{ ...styles.fabText, color: theme.bg }}>+</div>
      </button>
    </div>
  );
};

// 2. RECOVERY SCREEN
const RecoveryScreen = ({ addictions, resetStreak, deleteAddiction, setAddictionModalVisible, theme }) => {
  return (
    <div style={{ ...styles.screenContainer, overflowY: 'auto', maxHeight: 'calc(100vh - 180px)' }}>
      <div style={styles.header}>
        <div style={{ ...styles.greeting, color: theme.text }}>Recovery</div>
      </div>

      {addictions.length === 0 ? (
        <div style={{color: theme.subText, textAlign: 'center', marginTop: 50}}>No active trackers.</div>
      ) : (
        addictions.map((item) => {
          const days = getDaysSince(item.quitDate);
          return (
            <div key={item.id} style={{ ...styles.sobrietyCard, backgroundColor: theme.card, border: `1px solid ${theme.border}` }}>
              <div style={{ ...styles.sobrietyHeader, borderLeft: `4px solid ${item.color}` }}>
                <div>
                  <div style={{ ...styles.sobrietyTitle, color: theme.text }}>{item.icon}  {item.title}</div>
                  <div style={{ ...styles.sobrietyDate, color: theme.subText }}>Started: {new Date(item.quitDate).toLocaleDateString()}</div>
                </div>
                <div style={{display: 'flex', gap: 10}}>
                  <button onClick={() => resetStreak(item.id)} style={{ ...styles.resetBtn, backgroundColor: theme.dangerBg, cursor: 'pointer' }}>
                    <div style={{ ...styles.resetText, color: theme.dangerText }}>Reset</div>
                  </button>
                  <button onClick={() => deleteAddiction(item.id)} style={{ ...styles.resetBtn, backgroundColor: theme.border, cursor: 'pointer' }}>
                    <div style={{fontSize: 12}}>🗑️</div>
                  </button>
                </div>
              </div>

              <div style={styles.counterContainer}>
                <div style={{ ...styles.counterNumber, color: theme.text }}>{days}</div>
                <div style={{ ...styles.counterLabel, color: theme.subText }}>DAYS CLEAN</div>
              </div>

              {days >= 7 ? (
                <PulsingBadge theme={theme}>
                  <div style={{ ...styles.milestoneText, color: theme.success }}>🏅 {days} Day Streak!</div>
                </PulsingBadge>
              ) : (
                <div style={{marginTop: 20, textAlign: 'center'}}><div style={{color: theme.subText, fontSize: 12}}>Reach 7 days for a milestone</div></div>
              )}
            </div>
          );
        })
      )}

      <button onClick={() => setAddictionModalVisible(true)} style={{ ...styles.addAddictionBtn, borderColor: theme.border, cursor: 'pointer' }}>
        <div style={{ color: theme.subText, fontWeight: '600' }}>+ Track New Addiction</div>
      </button>
    </div>
  );
};

// 3. ANALYTICS SCREEN
const AnalyticsScreen = ({ theme }) => {
  return (
    <div style={{ ...styles.screenContainer, overflowY: 'auto', maxHeight: 'calc(100vh - 180px)' }}>
      <div style={styles.header}>
        <div style={{ ...styles.greeting, color: theme.text }}>Insights</div>
      </div>
      
      <div style={{ ...styles.streakCard, backgroundColor: theme.card, border: `1px solid ${theme.border}` }}>
        <div style={styles.streakEmoji}>🔥</div>
        <div>
          <div style={{ ...styles.streakCount, color: theme.text }}>12 Days</div>
          <div style={{ ...styles.streakLabel, color: theme.subText }}>Global Streak</div>
        </div>
      </div>
      
      <div style={{ ...styles.chartContainer, backgroundColor: theme.card, border: `1px solid ${theme.border}` }}>
        <div style={{ ...styles.sectionTitle, color: theme.text }}>Consistency</div>
        <div style={styles.barChart}>
          {[50, 80, 40, 90, 30, 100, 60].map((h, i) => (
            <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 24}}>
              <div style={{height: 100, width: 8, backgroundColor: theme.border, borderRadius: 4, display: 'flex', alignItems: 'flex-end'}}>
                <div style={{height: h, width: 8, backgroundColor: h > 80 ? theme.success : theme.accent, borderRadius: 4}} />
              </div>
            </div>
          ))}
        </div>
        <div style={{display: 'flex', justifyContent:'space-between', marginTop: 12}}>
          {['M','T','W','T','F','S','S'].map((d,i) => <div key={i} style={{fontSize:10, color: theme.subText, width:24, textAlign:'center'}}>{d}</div>)}
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---
export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const theme = isDarkMode ? themes.dark : themes.light;

  const [currentTab, setCurrentTab] = useState('Home');
  const [tasks, setTasks] = useState(initialTasks);
  const [addictions, setAddictions] = useState(initialAddictions);
  
  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [addictionModalVisible, setAddictionModalVisible] = useState(false);
  
  const [newTask, setNewTask] = useState('');
  const [newAddictionName, setNewAddictionName] = useState('');
  const [newAddictionIcon, setNewAddictionIcon] = useState('🚫');

  const resetStreak = (id) => {
    if (window.confirm("Reset Streak? Honesty is key. This will reset the counter back to day 1.")) {
      const yesterday = Date.now() - (24 * 60 * 60 * 1000);
      setAddictions(prev => prev.map(a => a.id === id ? { ...a, quitDate: yesterday } : a));
    }
  };

  const deleteAddiction = (id) => {
    if (window.confirm("Delete Tracker? This will end your tracking for this addiction.")) {
      setAddictions(prev => prev.filter(a => a.id !== id));
    }
  };

  const addAddiction = () => {
    if (newAddictionName.trim() === '') return;
    const newItem = {
      id: Math.random().toString(),
      title: newAddictionName,
      quitDate: Date.now(),
      icon: newAddictionIcon || '🚫',
      color: '#0BA5EC'
    };
    setAddictions([...addictions, newItem]);
    setNewAddictionName('');
    setNewAddictionIcon('🚫');
    setAddictionModalVisible(false);
  };

  const addTask = () => {
    if (newTask.trim().length === 0) return;
    setTasks([...tasks, { id: Math.random().toString(), title: newTask, time: 'Now', category: 'Personal', status: 'pending', icon: '⚡' }]);
    setNewTask('');
    setTaskModalVisible(false);
  };

  const toggleTask = (id) => setTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t));

  return (
    <div style={{ ...styles.container, backgroundColor: theme.bg }}>
      {/* HEADER */}
      <div style={styles.topBar}>
        <div style={{ ...styles.logo, color: theme.text }}>Rhythm.</div>
        <div style={{ display: 'flex', alignItems:'center', gap: 8 }}>
          <div style={{ fontSize: 16 }}>{isDarkMode ? '🌙' : '☀️'}</div>
          <label style={{ position: 'relative', display: 'inline-block', width: 51, height: 31 }}>
            <input 
              type="checkbox" 
              checked={isDarkMode} 
              onChange={(e) => setIsDarkMode(e.target.checked)}
              style={{ opacity: 0, width: 0, height: 0 }}
            />
            <span style={{
              position: 'absolute',
              cursor: 'pointer',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: isDarkMode ? '#333' : '#767577',
              transition: '0.4s',
              borderRadius: 34,
            }}>
              <span style={{
                position: 'absolute',
                content: '',
                height: 23,
                width: 23,
                left: isDarkMode ? 24 : 4,
                bottom: 4,
                backgroundColor: isDarkMode ? '#fff' : '#f4f3f4',
                transition: '0.4s',
                borderRadius: '50%',
              }} />
            </span>
          </label>
        </div>
      </div>

      <div style={{ flex: 1, position: 'relative' }}>
        {currentTab === 'Home' && <HomeScreen tasks={tasks} toggleTask={toggleTask} setTaskModalVisible={setTaskModalVisible} theme={theme} />}
        {currentTab === 'Analytics' && <AnalyticsScreen theme={theme} />}
        {currentTab === 'Recovery' && <RecoveryScreen addictions={addictions} resetStreak={resetStreak} deleteAddiction={deleteAddiction} setAddictionModalVisible={setAddictionModalVisible} theme={theme} />}
      </div>

      {/* TABS */}
      <div style={{ ...styles.tabBar, backgroundColor: theme.tabBar, borderTop: `1px solid ${theme.border}` }}>
        <button onClick={() => setCurrentTab('Home')} style={styles.tabItem}>
          <div style={{ ...styles.tabIcon, color: currentTab === 'Home' ? theme.navIconActive : theme.navIconInactive }}>📅</div>
          <div style={{ ...styles.tabText, color: currentTab === 'Home' ? theme.navIconActive : theme.navIconInactive }}>Today</div>
        </button>
        <button onClick={() => setCurrentTab('Recovery')} style={styles.tabItem}>
          <div style={{ ...styles.tabIcon, color: currentTab === 'Recovery' ? theme.navIconActive : theme.navIconInactive }}>❤️‍🩹</div>
          <div style={{ ...styles.tabText, color: currentTab === 'Recovery' ? theme.navIconActive : theme.navIconInactive }}>Recovery</div>
        </button>
        <button onClick={() => setCurrentTab('Analytics')} style={styles.tabItem}>
          <div style={{ ...styles.tabIcon, color: currentTab === 'Analytics' ? theme.navIconActive : theme.navIconInactive }}>📊</div>
          <div style={{ ...styles.tabText, color: currentTab === 'Analytics' ? theme.navIconActive : theme.navIconInactive }}>Insights</div>
        </button>
      </div>

      {/* TASK MODAL */}
      {taskModalVisible && (
        <div style={styles.modalOverlay} onClick={() => setTaskModalVisible(false)}>
          <div style={{ ...styles.modalView, backgroundColor: theme.card }} onClick={(e) => e.stopPropagation()}>
            <div style={{ ...styles.modalTitle, color: theme.text }}>New Activity</div>
            <input 
              style={{ ...styles.input, borderColor: theme.border, color: theme.text, backgroundColor: theme.bg }} 
              placeholder="Task Name" 
              value={newTask} 
              onChange={(e) => setNewTask(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
            />
            <div style={styles.modalButtons}>
              <button onClick={() => setTaskModalVisible(false)} style={{ color: theme.subText, fontSize: 16, background: 'none', border: 'none', cursor: 'pointer' }}>Cancel</button>
              <button onClick={addTask} style={{ color: theme.accent, fontSize: 16, fontWeight: 'bold', background: 'none', border: 'none', cursor: 'pointer' }}>Add</button>
            </div>
          </div>
        </div>
      )}

      {/* ADDICTION MODAL */}
      {addictionModalVisible && (
        <div style={styles.modalOverlay} onClick={() => setAddictionModalVisible(false)}>
          <div style={{ ...styles.modalView, backgroundColor: theme.card }} onClick={(e) => e.stopPropagation()}>
            <div style={{ ...styles.modalTitle, color: theme.text }}>Track Addiction</div>
            
            <div style={{color: theme.subText, marginBottom: 5}}>What are you quitting?</div>
            <input 
              style={{ ...styles.input, borderColor: theme.border, color: theme.text, backgroundColor: theme.bg }} 
              placeholder="e.g. Caffeine" 
              value={newAddictionName} 
              onChange={(e) => setNewAddictionName(e.target.value)}
            />
            
            <div style={{color: theme.subText, marginBottom: 5}}>Choose an Emoji</div>
            <input 
              style={{ ...styles.input, borderColor: theme.border, color: theme.text, backgroundColor: theme.bg }} 
              placeholder="e.g. ☕" 
              value={newAddictionIcon} 
              onChange={(e) => setNewAddictionIcon(e.target.value)}
              maxLength={2}
            />
            
            <div style={styles.modalButtons}>
              <button onClick={() => setAddictionModalVisible(false)} style={{ color: theme.subText, fontSize: 16, background: 'none', border: 'none', cursor: 'pointer' }}>Cancel</button>
              <button onClick={addAddiction} style={{ color: theme.accent, fontSize: 16, fontWeight: 'bold', background: 'none', border: 'none', cursor: 'pointer' }}>Start Tracking</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- STYLES ---
const styles = {
  container: { width: '100%', height: '100vh', display: 'flex', flexDirection: 'column', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  screenContainer: { flex: 1, paddingLeft: 24, paddingRight: 24, position: 'relative' },
  topBar: { paddingLeft: 24, paddingRight: 24, paddingTop: 10, paddingBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  logo: { fontSize: 20, fontWeight: '900', letterSpacing: -1 },
  header: { marginTop: 20, marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontSize: 32, fontWeight: '700', letterSpacing: -1 },
  subGreeting: { fontSize: 16, marginTop: 4 },
  listContent: { paddingBottom: 120 },
  timelineRow: { display: 'flex', marginBottom: 12 },
  timelineContainer: { display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: 16, width: 24 },
  timelineDot: { width: 12, height: 12, borderRadius: 6, marginTop: 24 },
  timelineLine: { width: 2, flex: 1, marginTop: 8, marginBottom: 8 },
  card: { flex: 1, borderRadius: 20, padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  timeText: { fontSize: 13, marginBottom: 6, fontWeight: '500' },
  taskTitle: { fontSize: 17, fontWeight: '600', marginBottom: 6 },
  icon: { fontSize: 24 },
  
  sobrietyCard: { borderRadius: 24, padding: 24, marginBottom: 16 },
  sobrietyHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingLeft: 12, marginBottom: 24 },
  sobrietyTitle: { fontSize: 18, fontWeight: 'bold' },
  sobrietyDate: { fontSize: 13, marginTop: 4 },
  resetBtn: { paddingLeft: 10, paddingRight: 10, paddingTop: 6, paddingBottom: 6, borderRadius: 8, border: 'none' },
  resetText: { fontSize: 12, fontWeight: 'bold' },
  counterContainer: { textAlign: 'center' },
  counterNumber: { fontSize: 56, fontWeight: '800', letterSpacing: -2 },
  counterLabel: { fontSize: 11, letterSpacing: 3, fontWeight: '700', marginTop: 0 },
  milestoneBadge: { marginTop: 20, padding: 12, borderRadius: 12, textAlign: 'center', width: '100%' },
  milestoneText: { fontWeight: '700', fontSize: 13 },
  addAddictionBtn: { border: '1px dashed', borderRadius: 20, padding: 20, textAlign: 'center', marginBottom: 50, background: 'transparent' },

  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 20 },
  streakCard: { borderRadius: 24, padding: 28, display: 'flex', alignItems: 'center', marginBottom: 24 },
  streakEmoji: { fontSize: 44, marginRight: 24 },
  streakCount: { fontSize: 28, fontWeight: '800' },
  streakLabel: { fontSize: 14 },
  chartContainer: { borderRadius: 24, padding: 24, marginBottom: 80 },
  barChart: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },

  tabBar: { position: 'absolute', bottom: 0, left: 0, right: 0, display: 'flex', height: 90, justifyContent: 'space-around', alignItems: 'flex-start', paddingTop: 16 },
  tabItem: { display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer' },
  tabIcon: { fontSize: 24, marginBottom: 4 },
  tabText: { fontSize: 11, fontWeight: '600' },
  fab: { position: 'absolute', bottom: 110, right: 24, width: 64, height: 64, borderRadius: 32, display: 'flex', justifyContent: 'center', alignItems: 'center', border: 'none', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' },
  fabText: { fontSize: 32, marginTop: -4 },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 24, zIndex: 1000 },
  modalView: { borderRadius: 24, padding: 32, maxWidth: 500, width: '100%' },
  modalTitle: { fontSize: 24, fontWeight: '800', marginBottom: 24 },
  input: { height: 56, border: '1px solid', borderRadius: 16, paddingLeft: 16, paddingRight: 16, marginBottom: 15, fontSize: 16, width: '100%', boxSizing: 'border-box' },
  modalButtons: { display: 'flex', justifyContent: 'flex-end', gap: 24 },
};