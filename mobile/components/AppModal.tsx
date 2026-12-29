import {ReactNode} from "react";
import {
    Modal as RNModal,
    Pressable,
    StyleProp,
    StyleSheet,
    View,
    ViewStyle
} from "react-native";

type AppModalProps = {
    isVisible: boolean;
    children: ReactNode;
    className?: string;
    style?: StyleProp<ViewStyle>;
    hasBackdrop?: boolean;
    backdropColor?: string;
    backdropOpacity?: number;
    onBackdropPress?: () => void;
    onBackButtonPress?: () => void;
    onModalShow?: () => void;
    onModalHide?: () => void;
    animationIn?: string;
    animationOut?: string;
    animationInTiming?: number;
    animationOutTiming?: number;
    swipeDirection?: string | string[];
    onSwipeComplete?: () => void;
    useNativeDriver?: boolean;
    avoidKeyboard?: boolean;
    coverScreen?: boolean;
};

export default function AppModal({
    isVisible,
    children,
    className,
    style,
    hasBackdrop = true,
    backdropColor = "black",
    backdropOpacity = 0.7,
    onBackdropPress,
    onBackButtonPress,
    onModalShow,
    onModalHide,
    animationIn
}: AppModalProps) {
    const animationType = animationIn?.toLowerCase().includes("slide") ? "slide" : "fade";

    return (
        <RNModal
            transparent
            visible={isVisible}
            animationType={animationType}
            onShow={onModalShow}
            onDismiss={onModalHide}
            onRequestClose={onBackButtonPress ?? onBackdropPress ?? (() => {})}
        >
            <View style={styles.root} pointerEvents="box-none">
                {hasBackdrop && (
                    <Pressable
                        style={[
                            StyleSheet.absoluteFill,
                            {backgroundColor: backdropColor, opacity: backdropOpacity}
                        ]}
                        onPress={onBackdropPress}
                    />
                )}
                <View
                    pointerEvents="box-none"
                    className={className}
                    style={[styles.content, style]}
                >
                    {children}
                </View>
            </View>
        </RNModal>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1
    },
    content: {
        flex: 1,
        justifyContent: "center"
    }
});
