import React from 'react';
import { Circle, CheckCircle, Printer, XCircle } from 'lucide-react';
import { SessionStatus } from '@/context/PrintSessionContext';

interface StatusBadgeProps {
  status: SessionStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'ACTIVE':
        return {
          label: 'Waiting for Upload',
          icon: Circle,
          className: 'status-badge status-pending',
        };
      case 'PAID':
        return {
          label: 'Ready to Print',
          icon: CheckCircle,
          className: 'status-badge status-active',
        };
      case 'PRINTED':
        return {
          label: 'Printing...',
          icon: Printer,
          className: 'status-badge status-active',
        };
      case 'TERMINATED':
        return {
          label: 'Session Ended',
          icon: XCircle,
          className: 'status-badge status-inactive',
        };
      default:
        return {
          label: 'Unknown',
          icon: Circle,
          className: 'status-badge status-inactive',
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div className={config.className}>
      <Icon className="w-4 h-4" />
      <span>{config.label}</span>
    </div>
  );
};

export default StatusBadge;
