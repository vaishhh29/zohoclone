// src/navigation/MailStackNavigator.js
import * as React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MailHomeScreen from './MailHomeScreen';
import NewMailScreen from './NewMailScreen';
import SentScreen from './SentScreen';
import DraftScreen from './DraftScreen';
import SpamScreen from './SpamScreen';
import TrashScreen from './TrashScreen';
import GroupsScreen from './GroupsScreen';
import MailDetailScreen from './MailDetails';
import SentDetails from './SentDetails';
import { AuthProvider } from '../../contexts/AuthContext';
import SpamDetailsScreen from './SpamDetails';

const MailStack = createNativeStackNavigator();

const MailStackNavigator = () => {
  return (
    <MailStack.Navigator initialRouteName="MailHome">
      <MailStack.Screen 
        name="MailHome" 
        component={MailHomeScreen} 
        options={{ 
            headerShown: false, 
        }} 
      />
      <MailStack.Screen 
        name="NewMail" 
        component={NewMailScreen} 
        options={{ 
            title: 'New Message',
            headerStyle: { backgroundColor: '#007bff' },
            headerTintColor: '#fff',
            headerTitleAlign:'center'
        }}
      />

     <MailStack.Screen 
        name="Sent" 
        component={SentScreen} 
        options={{ 
            title: 'Sent Mail',
            headerStyle: { backgroundColor: '#007bff' },
            headerTintColor: '#fff',
            headerTitleAlign:'center'
        }}
      />

 <MailStack.Screen 
        name="Draft" 
        component={DraftScreen} 
        options={{ 
        
        }}
      />

<MailStack.Screen 
        name="Spam" 
        component={SpamScreen} 
        options={{ 
       
        }}
      />

<MailStack.Screen 
        name="Trash" 
        component={TrashScreen} 
        options={{ 
          
        }}
      />

        <MailStack.Screen 
        name="Group" 
        component={GroupsScreen} 
        options={{ 
    
        }}
 />
  <MailStack.Screen 
        name="MailDetail" 
        component={MailDetailScreen} 
        options={{ 
    
        }}
 />
  <MailStack.Screen 
        name="sentdetails" 
        component={SentDetails} 
        options={{ 
    
        }}
 />

  <MailStack.Screen 
        name="SpamDetails" 
        component={SpamDetailsScreen} 
        options={{ 
    
        }}
 />

    </MailStack.Navigator>

    
  );
};

export default MailStackNavigator;