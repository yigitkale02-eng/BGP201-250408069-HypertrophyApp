import { type ComponentProps, type ReactNode, type ComponentRef, type Ref } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { C, F, S, U } from '../constants/theme';
export type IconName = ComponentProps<typeof Ionicons>['name'];
export function Icon({ name, color = C.white, size = 22 }: { name: IconName; color?: string; size?: number }) {
  return <Ionicons name={name} color={color} size={size} />;
}
export function Action({
  name,
  onPress,
  label,
  color,
  size,
  style,
}: {
  name: IconName;
  onPress: () => void;
  label: string;
  color?: string;
  size?: number;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={5}
      style={({ pressed }) => [
        { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 },
        style,
      ]}
    >
      <Icon name={name} color={color} size={size} />
    </Pressable>
  );
}
export function Button({
  label,
  onPress,
  mode = 'red',
  icon,
  small,
  busy,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  mode?: 'red' | 'outline' | 'quiet' | 'dark';
  icon?: IconName;
  small?: boolean;
  busy?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const fg = mode === 'outline' || mode === 'quiet' ? C.link : C.white;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        U.row,
        U.center,
        {
          backgroundColor: mode === 'red' ? C.red : mode === 'dark' ? C.raised : C.none,
          borderRadius: small ? 8 : 11,
          borderWidth: mode === 'outline' ? 1 : 0,
          borderColor: C.red,
          opacity: disabled ? 0.4 : pressed ? 0.72 : 1,
          paddingHorizontal: small ? 12 : 16,
          minHeight: small ? 38 : 49,
          gap: 7,
        },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Icon name={icon} size={small ? 16 : 19} color={fg} />}
          <Text
            style={{ color: fg, fontFamily: F.bold, fontSize: small ? S.sm : S.md, flexShrink: 1, textAlign: 'center' }}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
export function Fab({ onPress, label = 'Ekle' }: { onPress: () => void; label?: string }) {
  return (
    <Action
      label={label}
      name="add"
      size={32}
      onPress={onPress}
      style={{
        position: 'absolute',
        right: 18,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 22,
        backgroundColor: C.red,
      }}
    />
  );
}
export function Chip({
  text,
  active,
  onPress,
  icon,
}: {
  text: string;
  active?: boolean;
  onPress: () => void;
  icon?: IconName;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={[
        U.row,
        U.center,
        {
          borderRadius: 30,
          minHeight: 35,
          paddingHorizontal: 14,
          backgroundColor: active ? C.deep : C.panel,
          borderWidth: 1,
          borderColor: active ? C.red : C.raised,
          gap: 6,
        },
      ]}
    >
      {icon && <Icon name={icon} color={active ? C.link : C.muted} size={16} />}
      <Text style={[U.label, { color: active ? C.white : C.muted, fontSize: S.sm }]}>{text}</Text>
    </Pressable>
  );
}
export function TabsRow({ items, index, onChange }: { items: string[]; index: number; onChange: (value: number) => void }) {
  return (
    <View style={[U.row, { backgroundColor: C.top, gap: 0 }]}>
      {items.map((item, i) => (
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: index === i }}
          key={item}
          onPress={() => onChange(i)}
          style={[U.fill, U.center, { height: 46, borderBottomWidth: 2, borderBottomColor: index === i ? C.red : C.panel }]}
        >
          <Text style={[U.label, { color: index === i ? C.white : C.muted }]}>{item}</Text>
        </Pressable>
      ))}
    </View>
  );
}
export function Field({
  label,
  error,
  style,
  inputRef,
  ...props
}: TextInputProps & { label?: string; error?: string; inputRef?: Ref<ComponentRef<typeof TextInput>> }) {
  return (
    <View style={{ gap: 6 }}>
      {!!label && <Text style={U.label}>{label}</Text>}
      <TextInput
        ref={inputRef}
        placeholderTextColor={C.muted}
        selectionColor={C.red}
        accessibilityLabel={label ?? props.placeholder}
        {...props}
        style={[U.input, style]}
      />
      {!!error && <Text style={U.danger}>{error}</Text>}
    </View>
  );
}
export function Header({
  title,
  back,
  left,
  right,
}: {
  title: string;
  back?: boolean;
  left?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <View style={[U.row, { height: 56, backgroundColor: C.top, paddingHorizontal: 10, justifyContent: 'center' }]}>
      <View style={{ position: 'absolute', left: 9, zIndex: 1 }}>
        {back ? (
          <Action
            label="Geri"
            name="chevron-back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          />
        ) : (
          left
        )}
      </View>
      <Text numberOfLines={1} style={[U.heading, { maxWidth: '61%', textAlign: 'center' }]}>
        {title}
      </Text>
      <View style={{ position: 'absolute', right: 9, zIndex: 1 }}>{right}</View>
    </View>
  );
}
export function Page({
  children,
  title,
  back,
  right,
  left,
  scroll = true,
  tabs,
  fab,
}: {
  children: ReactNode;
  title?: string;
  back?: boolean;
  right?: ReactNode;
  left?: ReactNode;
  scroll?: boolean;
  tabs?: ReactNode;
  fab?: ReactNode;
}) {
  return (
    <SafeAreaView edges={back ? ['top', 'bottom'] : ['top']} style={[U.page, { backgroundColor: C.top }]}>
      {title && <Header {...{ title, right, back, left }} />}
      {tabs}
      <KeyboardAvoidingView style={U.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={U.pad}
          >
            {children}
          </ScrollView>
        ) : (
          children
        )}
        {fab}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Sheet({
  open,
  close,
  title,
  children,
  plain = false,
  full = false,
}: {
  open: boolean;
  close: () => void;
  title: string;
  children: ReactNode;
  plain?: boolean;
  full?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent animationType="slide" visible={open} onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: C.veil, paddingTop: insets.top + 12 }}
      >
        <Pressable accessibilityLabel="Kapat" style={{ flex: 1 }} onPress={close} />
        <View
          style={{
            backgroundColor: C.top,
            borderTopLeftRadius: 22,
            borderTopRightRadius: 22,
            overflow: 'hidden',
            height: full ? '97%' : undefined,
            maxHeight: '97%',
            paddingBottom: Math.max(14, insets.bottom),
          }}
        >
          <View style={[U.between, { padding: 12, paddingLeft: 18 }]}>
            <Text style={U.heading}>{title}</Text>
            <Action name="close" label="Kapat" onPress={close} />
          </View>
          {plain ? (
            children
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[U.pad, { paddingTop: 4, paddingBottom: 24 }]}
            >
              {children}
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export function Row({
  icon,
  title,
  detail,
  onPress,
  color = C.white,
}: {
  icon?: IconName;
  title: string;
  detail?: string;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[U.row, U.divider, { minHeight: 50 }]}>
      {icon && <Icon name={icon} color={color} size={20} />}
      <Text style={[U.text, U.fill, { color }]}>{title}</Text>
      {!!detail && <Text style={[U.small, { maxWidth: '48%' }]}>{detail}</Text>}
      <Icon name="chevron-forward" color={C.muted} size={17} />
    </Pressable>
  );
}
export function Empty({ text, icon = 'albums-outline' }: { text: string; icon?: IconName }) {
  return (
    <View style={[U.center, { padding: 26, gap: 12 }]}>
      <Icon name={icon} color={C.muted} size={28} />
      <Text style={[U.small, { textAlign: 'center' }]}>{text}</Text>
    </View>
  );
}
export function Logo() {
  return (
    <Text style={{ fontFamily: F.brand, fontSize: S.brand, color: C.white, letterSpacing: -1 }}>
      KALE<Text style={{ color: C.red }}>FIT</Text>
    </Text>
  );
}
