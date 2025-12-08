// src/navigation/MainDrawerNavigator.js
import * as React from 'react';
import { View, Text, Image } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';

import MailStackNavigator from './mail/MailStackNavigator';
import CalendarScreen from '../screens/CalendarScreen';
import TodoScreen from '../screens/TodoScreen';
import NotesApp from '../screens/NotesScreen';
import ContactsApp from '../screens/ContactScreen';
import BookmarkManager from '../screens/BookMark';

const Drawer = createDrawerNavigator();

// Import PNG icons from assets
const icons = {
  mail: require('../../assets/mails.png'),
  calendar: require('../../assets/calendar.png'),
  todo: require('../../assets/todo.png'),
  notes: require('../../assets/notes.png'),
  contacts: require('../../assets/contact.png'),
  bookmark: require('../../assets/bookmark.png'),
};

const DrawerIcon = ({ source, focused, size = 24 }) => (
  <Image
    source={source}
    style={{
      width: size,
      height: size,
      tintColor: focused ? '#007bff' : '#666',
    }}
    resizeMode="contain"
  />
);

const MainDrawerNavigator = () => {
  return (
    <Drawer.Navigator
      initialRouteName="Mail"
      screenOptions={{
        headerShown: true,
        drawerActiveBackgroundColor: '#007bff20',
        drawerActiveTintColor: '#007bff',
        drawerLabelStyle: { marginLeft: -5, fontWeight: '600' },
      }}
    >

      {/* MAIL MODULE */}
      <Drawer.Screen
        name="Mail"
        component={MailStackNavigator}
        options={{
          title: 'Mail',
          drawerIcon: ({ focused, size }) => (
            <DrawerIcon source={icons.mail} focused={focused} size={size} />
          ),
        }}
      />

      {/* CALENDAR */}
      <Drawer.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          title: 'Calendar',
          drawerIcon: ({ focused, size }) => (
            <DrawerIcon source={icons.calendar} focused={focused} size={size} />
          ),
        }}
      />

      {/* TODO */}
      <Drawer.Screen
        name="Todo"
        component={TodoScreen}
        options={{
          title: 'Todo',
          drawerIcon: ({ focused, size }) => (
            <DrawerIcon source={icons.todo} focused={focused} size={size} />
          ),
        }}
      />

      {/* NOTES */}
      <Drawer.Screen
        name="Notes"
        component={NotesApp}
        options={{
          title: 'Notes',
          drawerIcon: ({ focused, size }) => (
            <DrawerIcon source={icons.notes} focused={focused} size={size} />
          ),
        }}
      />

      {/* CONTACTS */}
      <Drawer.Screen
        name="Contacts"
        component={ContactsApp}
        options={{
          title: 'Contacts',
          drawerIcon: ({ focused, size }) => (
            <DrawerIcon source={icons.contacts} focused={focused} size={size} />
          ),
        }}
      />

      {/* BOOKMARK */}
      <Drawer.Screen
        name="Bookmark"
        component={BookmarkManager}
        options={{
          title: 'Bookmarks',
          drawerIcon: ({ focused, size }) => (
            <DrawerIcon source={icons.bookmark} focused={focused} size={size} />
          ),
        }}
      />

    </Drawer.Navigator>
  );
};

export default MainDrawerNavigator;