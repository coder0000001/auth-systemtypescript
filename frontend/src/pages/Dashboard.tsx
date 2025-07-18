import { useState } from 'react';
import { trpc } from '../utils/trpc';
import { format, parseISO } from 'date-fns';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [newWork, setNewWork] = useState({ title: '', description: '' });
  
  const { data: dailyWorks, refetch } = trpc.work.getDaily.useQuery({
    date: selectedDate.toISOString()
  });

  const createWork = trpc.work.create.useMutation({
    onSuccess: () => {
      refetch();
      setNewWork({ title: '', description: '' });
    }
  });

  const updateWork = trpc.work.update.useMutation({
    onSuccess: () => refetch()
  });

  const deleteWork = trpc.work.delete.useMutation({
    onSuccess: () => refetch()
  });

  const handleCreate = () => {
    createWork.mutate({
      title: newWork.title,
      description: newWork.description,
      date: selectedDate.toISOString()
    });
  };

  const handleToggleComplete = (work: any) => {
    updateWork.mutate({
      id: work.id,
      completed: !work.completed
    });
  };

  return (
    <div className="dashboard-container">
      <div className="calendar-section">
        <Calendar
          onChange={setSelectedDate}
          value={selectedDate}
        />
      </div>

      <div className="works-section">
        <h2>Works for {format(selectedDate, 'MMMM d, yyyy')}</h2>
        
        <div className="add-work">
          <input
            type="text"
            placeholder="Work title"
            value={newWork.title}
            onChange={(e) => setNewWork({...newWork, title: e.target.value})}
          />
          <textarea
            placeholder="Description"
            value={newWork.description}
            onChange={(e) => setNewWork({...newWork, description: e.target.value})}
          />
          <button onClick={handleCreate}>Add Work</button>
        </div>

        <div className="works-list">
          {dailyWorks?.map(work => (
            <div key={work.id} className={`work-item ${work.completed ? 'completed' : ''}`}>
              <div className="work-header">
                <h3>{work.title}</h3>
                <div className="work-actions">
                  <input
                    type="checkbox"
                    checked={work.completed}
                    onChange={() => handleToggleComplete(work)}
                  />
                  <button onClick={() => deleteWork.mutate({ id: work.id })}>
                    Delete
                  </button>
                </div>
              </div>
              {work.description && (
                <p className="work-description">{work.description}</p>
              )}
              <small>
                Created: {format(parseISO(work.createdAt.toString()), 'MMM d, h:mm a')}
              </small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}