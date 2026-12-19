import { Linking, View } from 'react-native';
import { mailLink, smsLink, telLink } from './links';
import { Btn } from './ui';

export const ContactButtons = ({ phone, email }: { phone: string; email: string }) => (
  <View style={{ flexDirection: 'row', gap: 8 }}>
    <Btn flex label="Call" onPress={() => Linking.openURL(telLink(phone))} />
    <Btn flex label="Text" onPress={() => Linking.openURL(smsLink(phone))} />
    <Btn flex label="Email" onPress={() => Linking.openURL(mailLink(email))} />
  </View>
);
