import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, MapPin, Clock, User, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import axios from 'axios';

const SiteVisitCalendar = ({ companyId }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [showVisitModal, setShowVisitModal] = useState(false);

  // Fetch all site visits
  const { data: visitsData, isLoading, refetch } = useQuery({
    queryKey: ['siteVisits', companyId],
    queryFn: async () => {
      const res = await axios.get(`/api/visits?companyId=${companyId}`);
      return res.data.data || [];
    },
  });

  // Update visit mutation
  const updateVisitMutation = useMutation({
    mutationFn: async ({ visitId, data }) => {
      return axios.patch(`/api/visits/${visitId}`, data);
    },
    onSuccess: () => {
      refetch();
      setShowVisitModal(false);
    },
  });

  // Get visits for a specific day
  const getVisitsForDay = (day) => {
    if (!visitsData) return [];
    return visitsData.filter((visit) => {
      const visitDate = new Date(visit.scheduledDate);
      return isSameDay(visitDate, day);
    });
  };

  // Generate calendar days
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const previousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Site Visit Schedule</h1>
        <p className="text-gray-500 mt-1">Track and manage property viewing appointments</p>
      </div>

      {/* Calendar */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{format(currentMonth, 'MMMM yyyy')}</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={previousMonth}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentMonth(new Date())}
              >
                Today
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={nextMonth}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-96">
              <div className="animate-spin">⏳</div>
            </div>
          ) : (
            <>
              {/* Days of week header */}
              <div className="grid grid-cols-7 gap-2 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div
                    key={day}
                    className="text-center font-semibold text-sm text-gray-600 py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-2">
                {days.map((day) => {
                  const dayVisits = getVisitsForDay(day);
                  const isCurrentMonth = isSameMonth(day, currentMonth);
                  const isToday = isSameDay(day, new Date());

                  return (
                    <div
                      key={day.toISOString()}
                      className={`min-h-24 p-2 rounded-lg border-2 transition-colors ${
                        isCurrentMonth
                          ? isToday
                            ? 'bg-blue-50 border-blue-300'
                            : 'bg-white border-gray-200'
                          : 'bg-gray-50 border-gray-100'
                      }`}
                    >
                      <p
                        className={`text-sm font-semibold mb-1 ${
                          isToday ? 'text-blue-600' : 'text-gray-600'
                        }`}
                      >
                        {format(day, 'd')}
                      </p>

                      <div className="space-y-1">
                        {dayVisits.slice(0, 2).map((visit) => (
                          <div
                            key={visit._id}
                            onClick={() => {
                              setSelectedVisit(visit);
                              setShowVisitModal(true);
                            }}
                            className="text-xs bg-gradient-to-r from-blue-500 to-blue-600 text-white p-1 rounded cursor-pointer hover:shadow-md transition-shadow truncate"
                            title={visit.propertyId?.title}
                          >
                            {visit.propertyId?.title?.substring(0, 12)}...
                          </div>
                        ))}
                        {dayVisits.length > 2 && (
                          <p className="text-xs text-gray-500 pl-1">
                            +{dayVisits.length - 2} more
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Upcoming Visits List */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Visits (Next 7 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {visitsData
              ?.filter((visit) => {
                const visitDate = new Date(visit.scheduledDate);
                const today = new Date();
                const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                return visitDate >= today && visitDate <= nextWeek;
              })
              .sort((a, b) =>
                new Date(a.scheduledDate).getTime() -
                new Date(b.scheduledDate).getTime()
              )
              .map((visit) => (
                <div
                  key={visit._id}
                  onClick={() => {
                    setSelectedVisit(visit);
                    setShowVisitModal(true);
                  }}
                  className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm">
                        {visit.propertyId?.title}
                      </h4>
                      <div className="space-y-1 mt-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {format(new Date(visit.scheduledDate), 'MMM d, yyyy h:mm a')}
                        </div>
                        {visit.contactId && (
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4" />
                            {visit.contactId.name}
                          </div>
                        )}
                        {visit.propertyId?.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            {visit.propertyId.location}
                          </div>
                        )}
                      </div>
                    </div>
                    <Badge className="flex-shrink-0" variant={
                      visit.status === 'completed' ? 'default' : 
                      visit.status === 'scheduled' ? 'secondary' : 'outline'
                    }>
                      {visit.status}
                    </Badge>
                  </div>
                </div>
              ))}

            {visitsData?.filter((visit) => {
              const visitDate = new Date(visit.scheduledDate);
              const today = new Date();
              const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
              return visitDate >= today && visitDate <= nextWeek;
            }).length === 0 && (
              <div className="text-center py-8">
                <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No scheduled visits in the next 7 days</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Visit Details Modal */}
      <Dialog open={showVisitModal} onOpenChange={setShowVisitModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Site Visit Details</DialogTitle>
          </DialogHeader>
          {selectedVisit && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-sm mb-1">Property</h4>
                <p className="text-sm text-gray-600">{selectedVisit.propertyId?.title}</p>
              </div>

              <div>
                <h4 className="font-semibold text-sm mb-1">Contact</h4>
                <p className="text-sm text-gray-600">{selectedVisit.contactId?.name}</p>
              </div>

              <div>
                <h4 className="font-semibold text-sm mb-1">Scheduled Date & Time</h4>
                <p className="text-sm text-gray-600">
                  {format(new Date(selectedVisit.scheduledDate), 'PPP p')}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-sm mb-1">Status</h4>
                <Badge>{selectedVisit.status}</Badge>
              </div>

              {selectedVisit.feedback && (
                <div>
                  <h4 className="font-semibold text-sm mb-1">Feedback</h4>
                  <p className="text-sm text-gray-600">{selectedVisit.feedback}</p>
                </div>
              )}

              <div>
                <h4 className="font-semibold text-sm mb-1">Update Status</h4>
                <select
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  value={selectedVisit.status}
                  onChange={(e) => {
                    updateVisitMutation.mutate({
                      visitId: selectedVisit._id,
                      data: { status: e.target.value },
                    });
                  }}
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SiteVisitCalendar;
