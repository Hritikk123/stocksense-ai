
import { useMemo, useState } from "react";

import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";

import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";

import useColorMode from "../../hooks/useColorMode";
import { useAuthContext } from "../../hooks/useAuthContext";
import {
  useNotifications,
  useNotificationMutations,
} from "../../hooks/useNotifications";

const drawerWidth = 250;

const extractNotifications = (response) => {
  return (
    response?.data?.notifications ??
    response?.notifications ??
    response?.data ??
    []
  );
};

const formatNotificationDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const Topbar = ({ onMenuClick }) => {
  const { mode, toggleColorMode } = useColorMode();
  const { user } = useAuthContext();

  const [notificationAnchor, setNotificationAnchor] = useState(null);

  const { data, isLoading, isError } = useNotifications();

  const {
    markAsReadMutation,
    markAllAsReadMutation,
    deleteNotificationMutation,
  } = useNotificationMutations();

  const notifications = useMemo(
    () => extractNotifications(data),
    [data]
  );

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const displayName = user?.name || user?.email || "User";
  const initials = displayName.charAt(0).toUpperCase();

  const handleNotificationOpen = (event) => {
    setNotificationAnchor(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  const handleMarkAsRead = (notificationId) => {
    markAsReadMutation.mutate(notificationId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleDeleteNotification = (notificationId) => {
    deleteNotificationMutation.mutate(notificationId);
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification._id);
    }
  };

  return (
    <AppBar
      position="fixed"
      color="inherit"
      elevation={0}
      sx={{
        width: { md: `calc(100% - ${drawerWidth}px)` },
        ml: { md: `${drawerWidth}px` },
        borderBottom: 1,
        borderColor: "divider",
        backgroundColor: "background.paper",
      }}
    >
      <Toolbar
        sx={{
          justifyContent: "space-between",
          minHeight: "72px !important",
        }}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton
            onClick={onMenuClick}
            sx={{ display: { md: "none" } }}
            aria-label="Open navigation"
          >
            <MenuRoundedIcon />
          </IconButton>

          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              Welcome back, {displayName}
            </Typography>

            <Typography variant="caption" color="text.secondary">
              Here's your market overview
            </Typography>
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={1.5}>
          <Tooltip title="Notifications">
            <IconButton
              onClick={handleNotificationOpen}
              aria-label="Open notifications"
              color="inherit"
            >
              <Badge
                badgeContent={unreadCount}
                color="error"
                max={99}
                overlap="circular"
              >
                <NotificationsNoneRoundedIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          <Menu
            anchorEl={notificationAnchor}
            open={Boolean(notificationAnchor)}
            onClose={handleNotificationClose}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            slotProps={{
              paper: {
                sx: {
                  width: { xs: 320, sm: 380 },
                  maxWidth: "calc(100vw - 24px)",
                  maxHeight: 480,
                  mt: 1.5,
                  borderRadius: 2,
                },
              },
            }}
          >
            <Box
              sx={{
                px: 2,
                py: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography fontWeight={700}>
                  Notifications
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  {unreadCount} unread
                </Typography>
              </Box>

              <Tooltip title="Mark all as read">
                <span>
                  <IconButton
                    size="small"
                    onClick={handleMarkAllAsRead}
                    disabled={
                      unreadCount === 0 ||
                      markAllAsReadMutation.isPending
                    }
                    aria-label="Mark all notifications as read"
                  >
                    <DoneAllRoundedIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>

            <Divider />

            {isLoading ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  py: 4,
                }}
              >
                <CircularProgress size={24} />
              </Box>
            ) : isError ? (
              <Box sx={{ p: 2 }}>
                <Typography color="error" variant="body2">
                  Could not load notifications.
                </Typography>
              </Box>
            ) : notifications.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 4, px: 2 }}>
                <NotificationsNoneRoundedIcon
                  sx={{ fontSize: 36, color: "text.disabled", mb: 1 }}
                />

                <Typography variant="body2" fontWeight={600}>
                  You're all caught up!
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  New price-alert notifications will appear here.
                </Typography>
              </Box>
            ) : (
              <List disablePadding>
                {notifications.map((notification) => (
                  <ListItem
                    key={notification._id}
                    disablePadding
                    secondaryAction={
                      <IconButton
                        edge="end"
                        size="small"
                        aria-label="Delete notification"
                        onClick={() =>
                          handleDeleteNotification(notification._id)
                        }
                        disabled={deleteNotificationMutation.isPending}
                      >
                        <DeleteOutlineRoundedIcon fontSize="small" />
                      </IconButton>
                    }
                    sx={{
                      backgroundColor: notification.isRead
                        ? "transparent"
                        : "action.hover",
                      borderBottom: 1,
                      borderColor: "divider",
                    }}
                  >
                    <MenuItem
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                      sx={{
                        width: "100%",
                        whiteSpace: "normal",
                        alignItems: "flex-start",
                        py: 1.5,
                        pr: 7,
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography
                            variant="body2"
                            fontWeight={notification.isRead ? 500 : 700}
                          >
                            {notification.title}
                          </Typography>
                        }
                        secondary={
                          <>
                            <Typography
                              component="span"
                              variant="caption"
                              color="text.secondary"
                              sx={{
                                display: "block",
                                whiteSpace: "normal",
                                mt: 0.5,
                              }}
                            >
                              {notification.message}
                            </Typography>

                            <Typography
                              component="span"
                              variant="caption"
                              color="text.disabled"
                              sx={{ display: "block", mt: 0.75 }}
                            >
                              {formatNotificationDate(
                                notification.createdAt
                              )}
                            </Typography>
                          </>
                        }
                      />
                    </MenuItem>
                  </ListItem>
                ))}
              </List>
            )}

            <Divider />

            <Box sx={{ p: 1, textAlign: "center" }}>
              <Button
                size="small"
                onClick={handleNotificationClose}
              >
                Close
              </Button>
            </Box>
          </Menu>

          <Tooltip title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}>
            <IconButton onClick={toggleColorMode} aria-label="Toggle theme">
              {mode === "light" ? (
                <DarkModeRoundedIcon />
              ) : (
                <LightModeRoundedIcon />
              )}
            </IconButton>
          </Tooltip>

          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: "primary.main",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;
