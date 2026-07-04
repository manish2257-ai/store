/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  Bell,
  AlertCircle,
  AlertTriangle,
  Clock,
  Check,
  Package,
  Calendar,
  X,
  CreditCard,
} from "lucide-react";
import { NotificationAlert } from "../types";

interface NotificationCenterProps {
  notifications: NotificationAlert[];
  token: string;
  onRefreshNotifications: () => void;
}

export default function NotificationCenter({
  notifications,
  token,
  onRefreshNotifications,
}: NotificationCenterProps) {
  const activeUnread = notifications.filter((n) => !n.read);

  const handleMarkAsRead = async (id: string) => {
    try {
      const res = await fetch(`/api/alerts/${id}/read`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        onRefreshNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const res = await fetch("/api/alerts/read-all", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        onRefreshNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "Low Stock":
        return <Package className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />;
      case "Out of Stock":
        return <AlertTriangle className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5 animate-bounce" />;
      case "Expiry Warning":
        return <Calendar className="h-4.5 w-4.5 text-orange-400 shrink-0 mt-0.5" />;
      case "High Demand":
        return <CreditCard className="h-4.5 w-4.5 text-indigo-400 shrink-0 mt-0.5" />;
      default:
        return <AlertCircle className="h-4.5 w-4.5 text-slate-400 shrink-0 mt-0.5" />;
    }
  };

  return (
    <div className="bg-slate-800/90 rounded-xl border border-slate-700/60 shadow p-4 text-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-700 pb-2.5">
        <span className="font-extrabold text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
          <Bell className="h-4.5 w-4.5 text-emerald-450 text-indigo-400" /> Notifications Feed ({activeUnread.length} unread alerts)
        </span>
        {activeUnread.length > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="text-[10px] text-emerald-400 hover:text-emerald-305 font-bold cursor-pointer"
          >
            Mark All as Read
          </button>
        )}
      </div>

      <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
        {notifications.map((alert) => {
          const getUrgencyBg = (type: string) => {
            if (alert.read) return "opacity-60 bg-slate-900 border-slate-850/30";
            if (type === "Out of Stock" || type === "Expiry Warning") return "bg-rose-955 bg-rose-950/40 text-rose-300 border-rose-900/30";
            if (type === "Low Stock") return "bg-amber-955 bg-amber-950/40 text-amber-300 border-amber-900/20";
            return "bg-slate-900 border-slate-800";
          };

          return (
            <div
              key={alert.id}
              className={`p-3 rounded-lg border flex items-start justify-between transition-all gap-4 text-xs ${getUrgencyBg(
                alert.type
              )}`}
            >
              <div className="flex gap-2.5 min-w-0 flex-1">
                {getAlertIcon(alert.type)}
                <div className="space-y-1 min-w-0 pr-3">
                  <span className={`block leading-relaxed max-w-[200px] sm:max-w-md font-medium text-slate-200`}>
                    {alert.message}
                  </span>
                  
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-1">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{new Date(alert.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {!alert.read && (
                <button
                  onClick={() => handleMarkAsRead(alert.id)}
                  className="p-1 hover:bg-emerald-950 hover:text-emerald-400 rounded text-slate-400 border border-slate-700 hover:border-emerald-900 shrink-0 transition"
                  title="Dismiss log notification alert"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}

        {notifications.length === 0 && (
          <div className="text-center py-20 text-slate-500 space-y-1.5">
            <span className="text-3xl block">🎉</span>
            <p className="text-xs">No pending stockpile or ledger issues!</p>
            <p className="text-[10px] text-slate-650 max-w-xs mx-auto leading-normal">
              Systems aligned correctly. We will alert you here if inventory levels fall below reorder limits or suppliers payment curves spike.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
