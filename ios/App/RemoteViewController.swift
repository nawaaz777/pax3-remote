import UIKit
import WebKit

/// Hosts the remote's web app in WBCore's Bluetooth-enabled web view.
class RemoteViewController: UIViewController, WBWebViewControllerDelegate {
    /// The remote itself. It is the same site that runs in a Web Bluetooth browser.
    static let remoteURL = URL(string: "https://nawaaz777.github.io/pax3-remote/")!

    private var webViewController: WBWebViewController!

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "LaunchBackground") ?? .black

        let storyboard = UIStoryboard(name: "WBCore", bundle: nil)
        guard let controller = storyboard.instantiateViewController(
            withIdentifier: "WebViewContainerController"
        ) as? WBWebViewController else {
            fatalError("WBCore storyboard is missing its web view controller")
        }
        controller.delegate = self
        webViewController = controller

        addChild(controller)
        controller.view.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(controller.view)
        NSLayoutConstraint.activate([
            controller.view.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            controller.view.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            controller.view.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            controller.view.trailingAnchor.constraint(equalTo: view.trailingAnchor),
        ])
        controller.didMove(toParent: self)

        controller.webView.isOpaque = false
        controller.webView.backgroundColor = view.backgroundColor
        controller.webView.allowsBackForwardNavigationGestures = false
        controller.webView.load(URLRequest(url: Self.remoteURL))
    }

    // MARK: - WBWebViewControllerDelegate

    /// The remote never downloads files.
    func canDownload(from host: String) async -> Bool { false }

    var downloadDirectory: URL? { nil }
}
