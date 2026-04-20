import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import './KanbanBoard.css';

const DEAL_STAGES = [
  { id: 'lead', label: 'Lead', color: 'bg-blue-100' },
  { id: 'negotiation', label: 'Negotiation', color: 'bg-yellow-100' },
  { id: 'offer', label: 'Offer', color: 'bg-purple-100' },
  { id: 'inspection', label: 'Inspection', color: 'bg-orange-100' },
  { id: 'closed', label: 'Closed Won', color: 'bg-green-100' },
];

const KanbanBoard = ({ companyId }) => {
  const [deals, setDeals] = useState({
    lead: [],
    negotiation: [],
    offer: [],
    inspection: [],
    closed: [],
  });

  // Fetch deals
  const { data: dealsData, isLoading, error } = useQuery({
    queryKey: ['deals', companyId],
    queryFn: async () => {
      const res = await axios.get(`/api/deals?companyId=${companyId}`);
      return res.data.data;
    },
  });

  // Update deal stage mutation
  const updateDealMutation = useMutation({
    mutationFn: async ({ dealId, stage }) => {
      const res = await axios.patch(`/api/deals/${dealId}`, { stage });
      return res.data;
    },
    onSuccess: () => {
      // Re-fetch deals
      refetch();
    },
  });

  // Organize deals by stage
  useEffect(() => {
    if (dealsData) {
      const organized = {
        lead: [],
        negotiation: [],
        offer: [],
        inspection: [],
        closed: [],
      };

      dealsData.forEach(deal => {
        if (organized[deal.stage]) {
          organized[deal.stage].push(deal);
        }
      });

      setDeals(organized);
    }
  }, [dealsData]);

  const handleDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return; // No change
    }

    const dealId = draggableId;
    updateDealMutation.mutate({
      dealId,
      stage: destination.droppableId,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-red-600">
            <AlertCircle className="w-5 h-5" />
            <span>Failed to load deals</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Deal Pipeline</h2>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          New Deal
        </Button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 pb-6 overflow-x-auto">
          {DEAL_STAGES.map(stage => (
            <div key={stage.id} className="flex-shrink-0 w-full lg:w-80">
              <Droppable droppableId={stage.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`rounded-lg p-4 min-h-96 ${
                      snapshot.isDraggingOver ? 'bg-purple-50' : 'bg-gray-50'
                    }`}
                  >
                    <div className="mb-4">
                      <h3 className="font-semibold text-lg">{stage.label}</h3>
                      <span className="text-sm text-gray-500">
                        {deals[stage.id].length} deal{deals[stage.id].length !== 1 ? 's' : ''}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {deals[stage.id].map((deal, index) => (
                        <Draggable
                          key={deal._id}
                          draggableId={deal._id}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`${stage.color} rounded-lg p-3 cursor-move transition-shadow ${
                                snapshot.isDragging
                                  ? 'shadow-lg ring-2 ring-purple-500'
                                  : 'shadow'
                              }`}
                            >
                              <h4 className="font-medium text-sm mb-2 truncate">
                                {deal.title}
                              </h4>
                              <div className="space-y-1 text-xs text-gray-600">
                                <p>Contact: {deal.contactId?.name || 'N/A'}</p>
                                <p className="font-semibold text-gray-900">
                                  ${deal.value?.toLocaleString() || '0'}
                                </p>
                              </div>
                              {deal.expectedCloseDate && (
                                <div className="mt-2 text-xs text-gray-500">
                                  Due:{' '}
                                  {new Date(deal.expectedCloseDate).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          )}
                        </Draggable>
                      ))}
                    </div>

                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};

export default KanbanBoard;
