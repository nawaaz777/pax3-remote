import UIKit

// WBCore was written to sit inside the WebBLE browser app. Its developer
// console (a log panel for web developers) refers to a few things from that
// app. This remote never shows the console, so these are minimal stand-ins
// that let WBCore build unchanged.

final class ConsoleSettings {
    var lastLocation: URL = RemoteViewController.remoteURL
    var lastConsoleHeight: Float = 1.0
    var lastYScrollOffset: Float = 0.0
}

let BUD = ConsoleSettings()

enum GeneralNotificationType {
    case info
    case error
}

extension NotificationCenter {
    func postGeneralNotification(
        _ systemImageName: String,
        _ text: String,
        _ type: GeneralNotificationType = .info
    ) {}
}

class WebBLEViewController: UIViewController {
    var webViewController: WBWebViewController!
    weak var consoleViewBottomConstraint: NSLayoutConstraint?

    func addConsoleCVC(_ controller: ConsoleContainerViewController) {}
    func removeConsoleCVC() {}
}
