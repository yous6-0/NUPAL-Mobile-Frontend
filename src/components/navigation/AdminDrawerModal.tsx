import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { Users, Brain, BookOpen, Layers, X, ClipboardList } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const { width } = Dimensions.get('window');
const DRAWER_WIDTH = width * 0.75;

export function AdminDrawerModal({ visible, onClose }: Props) {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute();
  
  const [slideAnim] = React.useState(new Animated.Value(-DRAWER_WIDTH));

  React.useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -DRAWER_WIDTH,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  const navItems = [
    { name: 'Overview', icon: <Layers size={22} color={colors.text} />, label: 'Dashboard' },
    { name: 'Students', icon: <Users size={22} color={colors.text} />, label: 'Students' },
    { name: 'RLEngine', icon: <Brain size={22} color={colors.text} />, label: 'RL Engine' },
    { name: 'Courses', icon: <BookOpen size={22} color={colors.text} />, label: 'Courses' },
    { name: 'Blocks', icon: <Layers size={22} color={colors.text} />, label: 'Blocks' },
    { name: 'AdminRegistrations', icon: <ClipboardList size={22} color={colors.text} />, label: 'Registrations' },
  ];

  const handleNavigate = (screenName: string) => {
    onClose();
    // Allow animation to finish
    setTimeout(() => {
      navigation.navigate(screenName);
    }, 200);
  };

  if (!visible && (slideAnim as any)._value === -DRAWER_WIDTH) return null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]} />
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.drawer, 
            { backgroundColor: colors.background, transform: [{ translateX: slideAnim }] }
          ]}
        >
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text }]}>Admin Menu</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={24} color={colors.muted} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.navContainer}>
            {navItems.map((item) => {
              const isActive = route.name === item.name;
              return (
                <TouchableOpacity 
                  key={item.name}
                  style={[
                    styles.navItem, 
                    isActive && { backgroundColor: colors.primary + '18' }
                  ]}
                  onPress={() => handleNavigate(item.name)}
                >
                  <View style={[styles.iconWrapper, isActive && { opacity: 1 }]}>
                    {React.cloneElement(item.icon, { color: isActive ? colors.primary : colors.text })}
                  </View>
                  <Text style={[
                    styles.navLabel, 
                    { color: isActive ? colors.primary : colors.text },
                    isActive && { fontWeight: '700' }
                  ]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  drawer: {
    width: DRAWER_WIDTH,
    height: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50, // Safe area approx
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 5,
  },
  navContainer: {
    padding: 15,
    gap: 5,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
  },
  iconWrapper: {
    marginRight: 15,
    opacity: 0.7,
  },
  navLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
});
