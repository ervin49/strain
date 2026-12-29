import AppHeader, {HeaderProps} from "@/components/AppHeader";

export const createScreenOptions = ({title, align = 'center', small = true}: HeaderProps) => ({
    headerShown: true,
    headerBackVisible: false,
    headerTitle: () => (
        <AppHeader title={title} align={align} small={small}></AppHeader>
    ),
    headerShadowVisible: true,
    headerStyle: {
        backgroundColor: "#000"
    },
    headerTintColor: '#008CFF'
});